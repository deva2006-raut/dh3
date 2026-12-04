import { corsHeaders, jsonResponse } from '../_shared/cors.ts';
import { sendOwnerResponseNotification } from '../_shared/email.ts';
import {
  checkRateLimit,
  createServiceClient,
  getClientIp,
  sanitizePlainText,
  sha256Hex,
  verifySignedSessionToken,
} from '../_shared/security.ts';

const ALLOWED_LANGUAGES = new Set(['en', 'hi', 'mr']);

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  if (req.method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed' }, 405);
  }

  try {
    const sessionSecret =
      Deno.env.get('VISITOR_SESSION_SECRET') || Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
    if (!sessionSecret) {
      return jsonResponse({ error: 'Server configuration error' }, 500);
    }

    const sessionToken = req.headers.get('x-visitor-session') || '';
    if (!sessionToken) {
      return jsonResponse({ error: 'session_required' }, 401);
    }

    const verified = await verifySignedSessionToken(sessionToken, sessionSecret);
    if (!verified) {
      return jsonResponse({ error: 'session_invalid' }, 401);
    }

    const supabase = createServiceClient();
    const tokenHash = await sha256Hex(sessionToken);

    const { data: sessionRow } = await supabase
      .from('visitor_sessions')
      .select('id, expires_at')
      .eq('id', verified.sessionId)
      .eq('session_token_hash', tokenHash)
      .maybeSingle();

    if (!sessionRow || new Date(sessionRow.expires_at).getTime() <= Date.now()) {
      return jsonResponse({ error: 'session_expired' }, 401);
    }

    // Rate limit submissions (max 10 submissions per hour per IP)
    const clientIpHash = await sha256Hex(getClientIp(req));
    const rate = await checkRateLimit(
      supabase,
      `submit:${clientIpHash}`,
      10,
      60 * 60 * 1000,
      30 * 60 * 1000,
    );
    if (!rate.allowed) {
      return jsonResponse({ error: 'rate_limited' }, 429);
    }

    const body = await req.json().catch(() => null);
    if (!body || typeof body !== 'object') {
      return jsonResponse({ error: 'Invalid payload' }, 400);
    }

    const language = typeof body.language === 'string' ? body.language : 'en';
    if (!ALLOWED_LANGUAGES.has(language)) {
      return jsonResponse({ error: 'Unsupported language' }, 400);
    }

    const answer1 = sanitizePlainText(body.answer_1, 200);
    const answer2 = sanitizePlainText(body.answer_2, 200);
    const answer3 = sanitizePlainText(body.answer_3, 200);
    const personalMessage = sanitizePlainText(body.personal_message, 5000);
    const clientSubmissionId = sanitizePlainText(body.client_submission_id, 100) || null;

    if (!answer1 || !answer2 || !answer3) {
      return jsonResponse({ error: 'Missing required answers' }, 400);
    }

    // Sanitize optional quiz answers if visitor explicitly included them
    let quizAnswers: Record<string, string> | null = null;
    if (body.quiz_answers && typeof body.quiz_answers === 'object') {
      const sanitizedQuiz: Record<string, string> = {};
      for (const key of ['q1', 'q2', 'q3', 'q4']) {
        const val = sanitizePlainText(
          (body.quiz_answers as Record<string, unknown>)[key],
          500,
        );
        if (val) sanitizedQuiz[key] = val;
      }
      if (Object.keys(sanitizedQuiz).length > 0) {
        quizAnswers = sanitizedQuiz;
      }
    }

    // Prevent accidental duplicate submissions via idempotency key
    if (clientSubmissionId) {
      const { data: existing } = await supabase
        .from('apology_responses')
        .select('id')
        .eq('client_submission_id', clientSubmissionId)
        .maybeSingle();

      if (existing) {
        return jsonResponse({ ok: true, id: existing.id, duplicate: true }, 200);
      }
    }

    const { data: inserted, error: insertError } = await supabase
      .from('apology_responses')
      .insert({
        visitor_session_id: sessionRow.id,
        client_submission_id: clientSubmissionId,
        language,
        answer_1: answer1,
        answer_2: answer2,
        answer_3: answer3,
        personal_message: personalMessage || null,
        quiz_answers: quizAnswers,
        is_read: false,
      })
      .select('id')
      .single();

    if (insertError || !inserted) {
      return jsonResponse({ error: 'Failed to save response' }, 500);
    }

    // Send email notification; never fail the request if email fails
    const emailResult = await sendOwnerResponseNotification(supabase, inserted.id);

    return jsonResponse(
      {
        ok: true,
        id: inserted.id,
        notificationStatus: emailResult.status,
      },
      201,
    );
  } catch {
    return jsonResponse({ error: 'Unexpected error saving response' }, 500);
  }
});
