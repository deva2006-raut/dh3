import { corsHeaders, jsonResponse } from '../_shared/cors.ts';
import {
  checkRateLimit,
  clearRateLimit,
  constantTimeCompare,
  createServiceClient,
  createSignedSessionToken,
  getClientIp,
  sha256Hex,
} from '../_shared/security.ts';

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  if (req.method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed' }, 405);
  }

  try {
    const expectedPassword = Deno.env.get('VISITOR_ACCESS_PASSWORD');
    const sessionSecret =
      Deno.env.get('VISITOR_SESSION_SECRET') || Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

    if (!expectedPassword || !sessionSecret) {
      return jsonResponse({ error: 'Server access configuration incomplete' }, 500);
    }

    const body = await req.json().catch(() => null);
    const password = typeof body?.password === 'string' ? body.password : '';
    if (!password) {
      return jsonResponse({ error: 'Password is required' }, 400);
    }

    const supabase = createServiceClient();
    const clientIp = getClientIp(req);
    const ipHash = await sha256Hex(clientIp);
    const rateKey = `visitor-pw:${ipHash}`;

    // Max 8 attempts per 15-minute window, 15-minute cooldown if exceeded
    const rate = await checkRateLimit(supabase, rateKey, 8, 15 * 60 * 1000, 15 * 60 * 1000);
    if (!rate.allowed) {
      return jsonResponse(
        {
          error: 'rate_limited',
          retryAfterSeconds: rate.retryAfterSeconds ?? 900,
        },
        429,
      );
    }

    const matches = await constantTimeCompare(password, expectedPassword);
    if (!matches) {
      return jsonResponse({ error: 'invalid_password' }, 401);
    }

    // Reset failed counter on success
    await clearRateLimit(supabase, rateKey);

    const sessionId = crypto.randomUUID();
    const ttlMs = 24 * 60 * 60 * 1000; // 24 hours
    const expiresAtMs = Date.now() + ttlMs;
    const expiresAtIso = new Date(expiresAtMs).toISOString();

    const token = await createSignedSessionToken(sessionId, expiresAtMs, sessionSecret);
    const tokenHash = await sha256Hex(token);

    const { error: insertError } = await supabase.from('visitor_sessions').insert({
      id: sessionId,
      session_token_hash: tokenHash,
      expires_at: expiresAtIso,
    });

    if (insertError) {
      return jsonResponse({ error: 'Unable to create session' }, 500);
    }

    return jsonResponse({
      authenticated: true,
      sessionToken: token,
      expiresAt: expiresAtIso,
    });
  } catch {
    return jsonResponse({ error: 'Unexpected error verifying password' }, 500);
  }
});
