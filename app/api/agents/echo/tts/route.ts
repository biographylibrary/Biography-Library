import { NextRequest, NextResponse } from 'next/server';
import { authenticateAgentRequest } from '@/lib/agents/agent-chat-handler';
import { withinBurstLimit } from '@/lib/agents/thread-service';
import { echoTtsModel, isEchoTtsConfigured } from '@/lib/echo/voice-config';
import { MAX_INPUT_CHARS, synthesizeVoxtralSpeech } from '@/lib/echo/voxtral-tts';
import { recordAiUsage } from '@/lib/ai/usage-recorder';
import { assertAiFeaturesEnabled } from '@/lib/server/require-ai-features';
import { buildServiceClient } from '@/lib/server/service-client';
import type { AnyClient } from '@/lib/server/service-client';

export const runtime = 'nodejs';

/**
 * Limiti propri della voce, separati dai messaggi di Echo: ascoltare non toglie conversazione.
 * In 24 ore si può ascoltare per intero anche una biografia molto lunga (250.000 caratteri); una
 * lettura chiede al massimo poche parti al minuto. Oltre il limite legge la voce del dispositivo.
 */
const TTS_CHARS_PER_DAY = 300_000;
const TTS_REQUESTS_PER_MINUTE = 20;
/** Una lettura intera chiede meno di cento parti. Il database restituisce al massimo mille righe: restare sotto rende il totale esatto. */
const TTS_REQUESTS_PER_DAY = 500;

/** Se il registro non si legge si lascia passare, come per il tetto in token: è una misura di costo. */
async function dailyVoiceUsedUp(serviceClient: AnyClient, userId: string): Promise<boolean> {
  const { data, error } = await serviceClient
    .from('ai_token_usage')
    .select('usage_units')
    .eq('user_id', userId)
    .eq('purpose', 'tts')
    .eq('ok', true)
    .gte('created_at', new Date(Date.now() - 86_400_000).toISOString())
    .limit(TTS_REQUESTS_PER_DAY);
  if (error) {
    console.error('[echo/tts] limite non verificato, si lascia passare:', error.message);
    return false;
  }
  const rows = (data ?? []) as { usage_units: number | string | null }[];
  return (
    rows.length >= TTS_REQUESTS_PER_DAY ||
    rows.reduce((n, r) => n + Number(r.usage_units ?? 0), 0) >= TTS_CHARS_PER_DAY
  );
}

export async function GET() {
  return NextResponse.json({
    configured: isEchoTtsConfigured(),
    provider: 'voxtral',
    region: 'eu-mistral',
  });
}

export async function POST(req: NextRequest) {
  const auth = await authenticateAgentRequest(req);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const serviceClient = buildServiceClient();

  const aiGate = await assertAiFeaturesEnabled(serviceClient, auth.userId);
  if (!aiGate.ok) {
    return NextResponse.json({ error: aiGate.error }, { status: aiGate.status });
  }

  if (!isEchoTtsConfigured()) {
    return NextResponse.json(
      {
        error: 'tts_not_configured',
        hint: 'Set MISTRAL_API_KEY (see docs/ECHO_VOICE.md). Browser TTS is used as fallback.',
      },
      { status: 503 }
    );
  }

  let body: { text?: string; language?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  const text = body.text?.trim();
  if (!text) {
    return NextResponse.json({ error: 'text is required' }, { status: 400 });
  }

  const language = body.language ?? 'en';

  if (
    !auth.isStaff &&
    (!withinBurstLimit(`tts:${auth.userId}`, TTS_REQUESTS_PER_MINUTE) ||
      (await dailyVoiceUsedUp(serviceClient, auth.userId)))
  ) {
    return NextResponse.json({ error: 'tts_limit_reached' }, { status: 429 });
  }

  // Sintesi vocale su Mistral (Voxtral), non su Infomaniak: si registrano i
  // caratteri inviati, l'unità di fatturazione del fornitore, non token.
  const sentChars = Math.min(text.length, MAX_INPUT_CHARS);
  const recordTts = (ok: boolean) =>
    recordAiUsage({
      purpose: 'tts',
      userId: auth.userId,
      model: echoTtsModel(),
      usageUnit: 'characters',
      usageUnits: sentChars,
      ok,
    });

  try {
    const audio = await synthesizeVoxtralSpeech(text, language);
    if (!audio) {
      await recordTts(false);
      return NextResponse.json({ error: 'TTS synthesis failed' }, { status: 502 });
    }
    await recordTts(true);

    return new NextResponse(audio, {
      status: 200,
      headers: {
        'Content-Type': 'audio/mpeg',
        'Cache-Control': 'no-store',
      },
    });
  } catch (err) {
    console.error('[echo/tts]', err);
    await recordTts(false);
    return NextResponse.json({ error: 'TTS synthesis failed' }, { status: 502 });
  }
}
