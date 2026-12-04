import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.47.10';
import { corsHeaders, jsonResponse } from '../_shared/cors.ts';
import { sendOwnerResponseNotification } from '../_shared/email.ts';
import { createServiceClient } from '../_shared/security.ts';

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  if (req.method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed' }, 405);
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL');
    const anonKey = Deno.env.get('SUPABASE_ANON_KEY');
    const authHeader = req.headers.get('Authorization');

    if (!supabaseUrl || !anonKey || !authHeader) {
      return jsonResponse({ error: 'Unauthorized' }, 401);
    }

    // Verify caller identity using their Supabase JWT
    const userClient = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: authHeader } },
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const {
      data: { user },
      error: userError,
    } = await userClient.auth.getUser();

    if (userError || !user) {
      return jsonResponse({ error: 'Unauthorized' }, 401);
    }

    const serviceClient = createServiceClient();

    // Verify admin status via app_metadata or admin_users table
    const isRoleAdmin = user.app_metadata?.role === 'admin';
    const { data: adminRecord } = await serviceClient
      .from('admin_users')
      .select('user_id')
      .eq('user_id', user.id)
      .maybeSingle();

    if (!isRoleAdmin && !adminRecord) {
      return jsonResponse({ error: 'Forbidden' }, 403);
    }

    const body = await req.json().catch(() => null);
    const responseId = typeof body?.responseId === 'string' ? body.responseId : '';
    if (!responseId) {
      return jsonResponse({ error: 'responseId is required' }, 400);
    }

    const { data: responseExists } = await serviceClient
      .from('apology_responses')
      .select('id')
      .eq('id', responseId)
      .maybeSingle();

    if (!responseExists) {
      return jsonResponse({ error: 'Response not found' }, 404);
    }

    const result = await sendOwnerResponseNotification(serviceClient, responseId);
    return jsonResponse({ ok: result.status !== 'failed', ...result }, 200);
  } catch {
    return jsonResponse({ error: 'Unexpected error retrying notification' }, 500);
  }
});
