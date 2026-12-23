import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";
import { errorName, transcriptionLimitReached } from "./rules.ts";

// Nei registri di questa funzione non entra mai il contenuto: né il testo
// trascritto, né le risposte del fornitore (che lo contengono), né il batch_id
// (che permette di scaricarlo). Solo stati, pesi e nomi di errore.

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers":
    "Content-Type, Authorization, X-Client-Info, Apikey, x-region",
};

// Tetto di peso dell'audio: 5 minuti pesano circa 1,2 MB a 32 kbit/s e 4,8 MB a
// 128 kbit/s. Tenere allineato con ECHO_MAX_AUDIO_BYTES in lib/echo/recording-limits.ts.
const MAX_AUDIO_BYTES = 12 * 1024 * 1024;

// Come STAFF_ROLES in lib/server/staff-roles.ts: lo staff è esente dai limiti d'uso.
const STAFF_ROLES = ["reviewer", "admin", "super_admin"];

function audioFileName(mimeType: string): string {
  if (mimeType.includes("mp4")) return "recording.mp4";
  if (mimeType.includes("ogg")) return "recording.ogg";
  return "recording.webm";
}

function errorResponse(message: string, status: number) {
  return new Response(JSON.stringify({ error: message }), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

function extractProductId(endpoint: string): string | null {
  const match = endpoint.match(/\/ai\/(\d+)\//);
  return match ? match[1] : null;
}

/**
 * Registra la chiamata in ai_token_usage con il ruolo di servizio. Per la
 * trascrizione si registra l'unità che il fornitore restituisce, senza
 * convertire in token: i secondi, se mai li restituisse; oggi (verificato il
 * 30 settembre 2026) Infomaniak Whisper restituisce solo `file_size`, i byte del
 * file. Un guasto del registro non rompe la risposta.
 */
type TranscriptionUnits = { unit: "seconds" | "bytes"; units: number } | null;

async function recordTranscriptionUsage(
  supabase: ReturnType<typeof createClient>,
  userId: string,
  ok: boolean,
  measured: TranscriptionUnits
) {
  try {
    const { error } = await supabase.from("ai_token_usage").insert({
      user_id: userId,
      purpose: "transcription",
      model: "whisper",
      usage_unit: measured?.unit ?? null,
      usage_units: measured?.units ?? null,
      ok,
    });
    if (error) console.error("ai_token_usage insert failed:", error.message);
  } catch (err) {
    console.error("ai_token_usage insert threw:", err);
  }
}

function readSeconds(...candidates: unknown[]): number | null {
  for (const value of candidates) {
    const n = typeof value === "string" ? Number(value) : value;
    if (typeof n === "number" && Number.isFinite(n) && n >= 0) return n;
  }
  return null;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    if (req.method !== "POST") {
      return errorResponse("Method not allowed", 405);
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const infomaniakToken = Deno.env.get("INFOMANIAK_AI_TOKEN") || "";
    const infomaniakEndpoint = Deno.env.get("INFOMANIAK_AI_ENDPOINT") || "";

    if (!infomaniakToken) {
      return errorResponse(
        "Infomaniak AI is not configured. Please set INFOMANIAK_AI_TOKEN in Supabase secrets.",
        503
      );
    }

    const productId = extractProductId(infomaniakEndpoint);
    if (!productId) {
      return errorResponse(
        "Could not determine product_id from INFOMANIAK_AI_ENDPOINT.",
        503
      );
    }

    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return errorResponse("Missing authorization header", 401);
    }

    const token = authHeader.replace("Bearer ", "");
    const supabase = createClient(supabaseUrl, serviceRoleKey);

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser(token);

    if (authError || !user) {
      const isExpiry =
        authError?.message?.toLowerCase().includes("expired") ||
        authError?.message?.toLowerCase().includes("token is expired") ||
        authError?.status === 401;
      if (isExpiry) {
        return errorResponse("TOKEN_EXPIRED", 401);
      }
      return errorResponse("Unauthorized", 401);
    }

    const { data: aiProfile, error: aiProfileError } = await supabase
      .from("profiles")
      .select("ai_features_enabled, role")
      .eq("id", user.id)
      .maybeSingle();
    if (
      aiProfileError ||
      !(aiProfile as { ai_features_enabled?: boolean } | null)?.ai_features_enabled
    ) {
      return errorResponse("ai_features_disabled", 403);
    }

    const role = (aiProfile as { role?: string | null }).role ?? "";
    if (!STAFF_ROLES.includes(role)) {
      const limit = await transcriptionLimitReached(async ({ since, onlyOk }) => {
        let query = supabase
          .from("ai_token_usage")
          .select("id", { count: "exact", head: true })
          .eq("user_id", user.id)
          .eq("purpose", "transcription")
          .gte("created_at", since);
        if (onlyOk) query = query.eq("ok", true);
        const { count, error } = await query;
        if (error) {
          console.error("Transcription limit count failed:", error.code);
          return null;
        }
        return count;
      });
      if (limit) return errorResponse(limit, 429);
    }

    const declaredLength = Number(req.headers.get("content-length") ?? "0");
    if (declaredLength > MAX_AUDIO_BYTES + 64 * 1024) {
      return errorResponse("Audio file too large", 413);
    }

    const contentType = req.headers.get("content-type") || "";
    if (!contentType.includes("multipart/form-data")) {
      return errorResponse("Expected multipart/form-data body", 400);
    }

    let incomingForm: FormData;
    try {
      incomingForm = await req.formData();
    } catch {
      return errorResponse("Failed to parse multipart form data", 400);
    }

    const fileEntry = incomingForm.get("file");
    if (!fileEntry || !(fileEntry instanceof File)) {
      return errorResponse("Missing 'file' field in form data", 400);
    }

    const language = incomingForm.get("language");

    if (fileEntry.size > MAX_AUDIO_BYTES) {
      return errorResponse("Audio file too large", 413);
    }

    const audioBytes = await fileEntry.arrayBuffer();
    const audioBlob = new Blob([audioBytes], { type: fileEntry.type || "audio/webm" });

    const outboundForm = new FormData();
    outboundForm.append("file", audioBlob, audioFileName(audioBlob.type));
    outboundForm.append("model", "whisper");
    if (language && typeof language === "string" && language.trim()) {
      outboundForm.append("language", language.trim());
    }

    console.log("Transcription request:", audioBytes.byteLength, "bytes,", fileEntry.type);

    const transcriptionUrl = `https://api.infomaniak.com/1/ai/${productId}/openai/audio/transcriptions`;
    const resultsBaseUrl = `https://api.infomaniak.com/1/ai/${productId}/results`;

    let startRes: Response;
    try {
      startRes = await fetch(transcriptionUrl, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${infomaniakToken}`,
        },
        body: outboundForm,
        signal: AbortSignal.timeout(30_000),
      });
    } catch (fetchErr: any) {
      console.error("Transcription start fetch error:", errorName(fetchErr));
      await recordTranscriptionUsage(supabase, user.id, false, null);
      return errorResponse(
        "Failed to reach transcription service. Please try again.",
        502
      );
    }

    console.log("Infomaniak transcription start status:", startRes.status);
    const startText = await startRes.text();

    if (!startRes.ok) {
      await recordTranscriptionUsage(supabase, user.id, false, null);
      return errorResponse(
        `Transcription service returned error ${startRes.status}`,
        502
      );
    }

    let startJson: { batch_id?: string };
    try {
      startJson = JSON.parse(startText);
    } catch {
      return errorResponse("Invalid response from transcription service", 502);
    }

    const batchId = startJson.batch_id;
    if (!batchId) {
      return errorResponse("Transcription service did not return a batch_id", 502);
    }

    const pollUrl = `${resultsBaseUrl}/${batchId}`;

    const POLL_INTERVAL_MS = 2000;
    const MAX_WAIT_MS = 60_000;
    const started = Date.now();

    while (Date.now() - started < MAX_WAIT_MS) {
      await new Promise((resolve) => setTimeout(resolve, POLL_INTERVAL_MS));

      let pollRes: Response;
      try {
        pollRes = await fetch(pollUrl, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${infomaniakToken}`,
          },
          signal: AbortSignal.timeout(15_000),
        });
      } catch (pollErr: any) {
        console.error("Poll fetch error:", errorName(pollErr));
        continue;
      }

      console.log("Infomaniak poll status:", pollRes.status);
      const pollText = await pollRes.text();

      if (!pollRes.ok) {
        await recordTranscriptionUsage(supabase, user.id, false, null);
        return errorResponse(`Polling returned error ${pollRes.status}`, 502);
      }

      let pollJson: { status?: string; text?: string; result?: { text?: string } };
      try {
        pollJson = JSON.parse(pollText);
      } catch {
        return errorResponse("Invalid poll response from transcription service", 502);
      }

      const status = pollJson.status;
      if (status === "complete" || status === "completed" || status === "success") {
        const dataObj = typeof pollJson.data === "string" ? JSON.parse(pollJson.data) : pollJson.data;
        const transcribedText = dataObj?.text ?? pollJson.text ?? pollJson.result?.text ?? "";
        const seconds = readSeconds(
          dataObj?.duration,
          dataObj?.usage?.seconds,
          dataObj?.usage?.duration,
          (pollJson as any).duration,
          (pollJson as any).usage?.seconds
        );
        const bytes = readSeconds((pollJson as any).file_size);
        await recordTranscriptionUsage(
          supabase,
          user.id,
          true,
          seconds != null
            ? { unit: "seconds", units: seconds }
            : bytes != null
              ? { unit: "bytes", units: bytes }
              : null
        );
        console.log("Transcription complete. Text length:", transcribedText.length);
        return new Response(JSON.stringify({ text: transcribedText }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      if (status === "failed" || status === "error") {
        await recordTranscriptionUsage(supabase, user.id, false, null);
        return errorResponse("Transcription job failed on server", 502);
      }

      console.log("Poll status:", status, "— continuing to wait...");
    }

    await recordTranscriptionUsage(supabase, user.id, false, null);
    return errorResponse("Transcription timed out after 60 seconds", 504);
  } catch (e) {
    console.error("audio-transcription edge function error:", errorName(e));
    return errorResponse("Internal server error", 500);
  }
});
