import { corsHeaders, jsonResponse } from '../_shared/cors.ts';
import {
  createServiceClient,
  sha256Hex,
  verifySignedSessionToken,
} from '../_shared/security.ts';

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
      return jsonResponse({ valid: false }, 500);
    }

    const headerToken = req.headers.get('x-visitor-session') || '';
    const body = await req.json().catch(() => ({}));
    const token = headerToken || (typeof body?.sessionToken === 'string' ? body.sessionToken : '');

    if (!token) {
      return jsonResponse({ valid: false }, 401);
    }

    const verified = await verifySignedSessionToken(token, sessionSecret);
    if (!verified) {
      return jsonResponse({ valid: false }, 401);
    }

    const supabase = createServiceClient();
    const tokenHash = await sha256Hex(token);

    const { data: session } = await supabase
      .from('visitor_sessions')
      .select('id, expires_at')
      .eq('id', verified.sessionId)
      .eq('session_token_hash', tokenHash)
      .maybeSingle();

    if (!session || new Date(session.expires_at).getTime() <= Date.now()) {
      return jsonResponse({ valid: false }, 401);
    }

    return jsonResponse({
      valid: true,
      expiresAt: session.expires_at,
    });
  } catch {
    return jsonResponse({ valid: false }, 500);
  }
});
