import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";
import { sendTransactionalEmail } from "../../../shared/email/send.ts";
import { engagementNotice, type EngagementTemplateId } from "../../../shared/email/render.ts";
import { resolveUserEmailLocale } from "../../../shared/email/locale.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

const BATCH_LIMIT = 50;

/** Solo autori con l'account attivo: chi è sospeso o in lista d'attesa non potrebbe aprire il collegamento. */
const AUTHOR = "profiles!biographies_user_id_fkey!inner(email, language, account_status)";

type Reminder = {
  id: string;
  title: string | null;
  user_id: string;
  profiles: { email: string | null; language: string | null };
};

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  const cronSecret = Deno.env.get("CRON_SECRET");
  const authHeader = req.headers.get("authorization");
  if (!cronSecret || authHeader !== `Bearer ${cronSecret}`) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  if (Deno.env.get("ENGAGEMENT_EMAILS_ENABLED") === "false") {
    return new Response(JSON.stringify({ ok: true, skipped: true }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  const reminderDays = Number(Deno.env.get("PDF_DRAFT_REMINDER_DAYS") ?? "7");
  const siteUrl = (Deno.env.get("SITE_URL") ?? "https://app.biographylibrary.org").replace(/\/$/, "");
  const resendEnv = {
    apiKey: Deno.env.get("RESEND_API_KEY"),
    from: Deno.env.get("RESEND_FROM_EMAIL"),
    siteName: Deno.env.get("SITE_NAME") ?? "Biography Library",
    siteUrl,
  };

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    { auth: { persistSession: false } },
  );

  const { data: maintenance } = await supabase
    .from("site_settings")
    .select("value")
    .eq("key", "maintenance")
    .maybeSingle();
  if (maintenance?.value?.enabled === true) {
    return new Response(JSON.stringify({ ok: true, skipped: "maintenance" }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  const nowIso = new Date().toISOString();

  /** Email, avviso nell'app e data d'invio, in quest'ordine: si segna solo ciò che è partito. */
  async function remind(
    row: Reminder,
    templateId: EngagementTemplateId,
    sentColumn: "chapter_available_email_sent_at" | "pdf_draft_reminder_sent_at",
    idempotencyKey: string,
    vars: (locale: string) => Record<string, string>,
  ): Promise<boolean> {
    if (!row.profiles.email) return false;
    const locale = resolveUserEmailLocale({ profileLanguage: row.profiles.language });
    try {
      const result = await sendTransactionalEmail({
        to: row.profiles.email,
        templateId,
        locale,
        vars: {
          biographyTitle: row.title ?? "",
          editorUrl: `${siteUrl}/biography/${row.id}/edit`,
          ...vars(locale),
        },
        idempotencyKey,
        env: resendEnv,
      });
      if (!result.sent) return false;

      const { error: noticeError } = await supabase.from("user_notifications").insert({
        user_id: row.user_id,
        message: engagementNotice(templateId, locale),
        link: `/biography/${row.id}/edit`,
      });
      if (noticeError) console.error("[engagement] notice failed", row.id, noticeError.message);

      const { error: markError } = await supabase
        .from("biographies")
        .update({ [sentColumn]: nowIso })
        .eq("id", row.id);
      if (markError) console.error("[engagement] mark failed", row.id, markError.message);
      return true;
    } catch (err) {
      console.error("[engagement] failed", templateId, row.id, err);
      return false;
    }
  }

  let g1Sent = 0;
  let g2Sent = 0;

  const { data: chapterRows, error: chapterError } = await supabase
    .from("biographies")
    .select(`id, title, user_id, next_chapter_available_at, ${AUTHOR}`)
    .eq("status", "published")
    .eq("is_frozen", false)
    .eq("profiles.account_status", "active")
    .is("translation_of", null)
    .gte("chapters_count", 1)
    .lte("next_chapter_available_at", nowIso)
    .is("chapter_available_email_sent_at", null)
    .limit(BATCH_LIMIT);

  for (const row of (chapterRows ?? []) as unknown as Array<Reminder & { next_chapter_available_at: string }>) {
    const sent = await remind(
      row,
      "engagement_chapter_available",
      "chapter_available_email_sent_at",
      `chapter-available/${row.id}/${row.next_chapter_available_at}`,
      (locale) => ({ availableDate: new Date(row.next_chapter_available_at).toLocaleDateString(locale) }),
    );
    if (sent) g1Sent += 1;
  }

  const staleBefore = new Date(Date.now() - reminderDays * 24 * 60 * 60 * 1000).toISOString();

  const { data: draftRows, error: draftError } = await supabase
    .from("biographies")
    .select(`id, title, user_id, pdf_draft_started_at, pdf_draft_iteration, ${AUTHOR}`)
    .eq("status", "pdf_draft")
    .eq("is_frozen", false)
    .eq("profiles.account_status", "active")
    .is("translation_of", null)
    .not("pdf_draft_started_at", "is", null)
    .lte("updated_at", staleBefore)
    .is("pdf_draft_reminder_sent_at", null)
    .limit(BATCH_LIMIT);

  for (
    const row of (draftRows ?? []) as unknown as Array<
      Reminder & { pdf_draft_started_at: string; pdf_draft_iteration: number | null }
    >
  ) {
    const sent = await remind(
      row,
      "engagement_pdf_draft_reminder",
      "pdf_draft_reminder_sent_at",
      `pdf-draft-reminder/${row.id}/${row.pdf_draft_started_at}`,
      () => ({ draftIteration: String(row.pdf_draft_iteration ?? 1) }),
    );
    if (sent) g2Sent += 1;
  }

  const readError = chapterError ?? draftError;
  if (readError) {
    console.error("[engagement] read failed", readError.message);
    return new Response(JSON.stringify({ error: "Read failed", g1Sent, g2Sent }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  return new Response(JSON.stringify({ ok: true, g1Sent, g2Sent }), {
    status: 200,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
});
