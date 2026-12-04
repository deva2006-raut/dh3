import { getEdgeFunctionUrl, isSupabaseConfigured, supabase } from './supabaseClient';
import type { ApologyResponseRecord, NotificationLogRecord } from '../types';

const DEV_ADMIN_TOKEN_KEY = 'ola_dev_admin_token';

function getDevAdminToken(): string | null {
  if (typeof window === 'undefined') return null;
  return window.sessionStorage.getItem(DEV_ADMIN_TOKEN_KEY);
}

export async function signInAdmin(
  identifier: string,
  password: string,
): Promise<{ ok: boolean; errorType?: 'config' | 'invalid' }> {
  const trimmed = identifier.trim();

  if (!isSupabaseConfigured || !supabase) {
    const endpoint = import.meta.env.DEV
      ? '/__dev-auth/admin-login'
      : '/api/auth?action=admin-login';
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier: trimmed, password }),
      });
      if (res.status >= 500) return { ok: false, errorType: 'config' };
      if (!res.ok) return { ok: false, errorType: 'invalid' };
      const payload = await res.json().catch(() => ({}));
      if (!payload?.adminToken) return { ok: false, errorType: 'invalid' };
      window.sessionStorage.setItem(DEV_ADMIN_TOKEN_KEY, payload.adminToken as string);
      return { ok: true };
    } catch {
      return { ok: false, errorType: 'invalid' };
    }
  }

  const domain =
    (import.meta.env.VITE_ADMIN_EMAIL_DOMAIN as string | undefined) ||
    'admin.ourlittleapology.local';
  const email = trimmed.includes('@') ? trimmed : `${trimmed}@${domain}`;

  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) return { ok: false, errorType: 'invalid' };
  return { ok: true };
}

export async function signOutAdmin(): Promise<void> {
  if (!isSupabaseConfigured || !supabase) {
    const token = getDevAdminToken();
    if (token) {
      const endpoint = import.meta.env.DEV
        ? '/__dev-auth/admin-logout'
        : '/api/auth?action=admin-logout';
      await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({}),
      }).catch(() => {});
    }
    window.sessionStorage.removeItem(DEV_ADMIN_TOKEN_KEY);
    return;
  }

  await supabase.auth.signOut();
}

export async function checkIsAdminUser(): Promise<{
  hasSession: boolean;
  isAdmin: boolean;
}> {
  if (!isSupabaseConfigured || !supabase) {
    const token = getDevAdminToken();
    if (!token) return { hasSession: false, isAdmin: false };
    const endpoint = import.meta.env.DEV
      ? '/__dev-auth/admin-session'
      : '/api/auth?action=admin-session';
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({}),
      });
      if (!res.ok) {
        window.sessionStorage.removeItem(DEV_ADMIN_TOKEN_KEY);
        return { hasSession: false, isAdmin: false };
      }
      const payload = await res.json().catch(() => ({}));
      const valid = payload?.valid === true;
      return { hasSession: valid, isAdmin: valid };
    } catch {
      return { hasSession: false, isAdmin: false };
    }
  }

  const {
    data: { session },
  } = await supabase.auth.getSession();
  if (!session) return { hasSession: false, isAdmin: false };

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { hasSession: false, isAdmin: false };

  if (user.app_metadata?.role === 'admin') {
    return { hasSession: true, isAdmin: true };
  }

  const { data } = await supabase
    .from('admin_users')
    .select('user_id')
    .eq('user_id', user.id)
    .maybeSingle();

  return { hasSession: true, isAdmin: Boolean(data?.user_id) };
}

export async function fetchAllResponses(): Promise<ApologyResponseRecord[]> {
  if (!isSupabaseConfigured || !supabase) {
    const token = getDevAdminToken();
    if (!token) throw new Error('Unauthorized');
    const endpoint = import.meta.env.DEV
      ? '/__dev-auth/admin-responses'
      : '/api/auth?action=admin-responses';
    const res = await fetch(endpoint, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) throw new Error('Unable to load responses');
    const payload = await res.json();
    return (payload?.responses ?? []) as ApologyResponseRecord[];
  }

  const { data, error } = await supabase
    .from('apology_responses')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) throw error;
  return (data ?? []) as ApologyResponseRecord[];
}

export async function updateResponseReadStatus(
  id: string,
  isRead: boolean,
): Promise<void> {
  if (!isSupabaseConfigured || !supabase) {
    if (import.meta.env.DEV) {
      const token = getDevAdminToken();
      if (!token) throw new Error('Unauthorized');
      const res = await fetch('/__dev-auth/admin-toggle-read', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ id, isRead }),
      });
      if (!res.ok) throw new Error('Failed to update');
      return;
    }
    throw new Error('Supabase is not configured');
  }

  const { error } = await supabase
    .from('apology_responses')
    .update({ is_read: isRead })
    .eq('id', id);

  if (error) throw error;
}

export async function deleteResponseRecord(id: string): Promise<void> {
  if (!isSupabaseConfigured || !supabase) {
    if (import.meta.env.DEV) {
      const token = getDevAdminToken();
      if (!token) throw new Error('Unauthorized');
      const res = await fetch('/__dev-auth/admin-delete-response', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ id }),
      });
      if (!res.ok) throw new Error('Failed to delete');
      return;
    }
    throw new Error('Supabase is not configured');
  }

  const { error } = await supabase.from('apology_responses').delete().eq('id', id);
  if (error) throw error;
}

export async function fetchNotificationLogs(
  responseId: string,
): Promise<NotificationLogRecord[]> {
  if (!isSupabaseConfigured || !supabase) {
    return [];
  }

  const { data, error } = await supabase
    .from('notification_logs')
    .select('*')
    .eq('response_id', responseId)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return (data ?? []) as NotificationLogRecord[];
}

export async function retryEmailNotification(
  responseId: string,
): Promise<{ ok: boolean; status?: string; errorMessage?: string }> {
  if (!isSupabaseConfigured || !supabase) {
    return {
      ok: false,
      errorMessage: 'Configure Supabase & Resend credentials to send emails.',
    };
  }

  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session?.access_token) {
    throw new Error('Not authenticated');
  }

  const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;
  const res = await fetch(getEdgeFunctionUrl('retry-notification'), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      apikey: anonKey,
      Authorization: `Bearer ${session.access_token}`,
    },
    body: JSON.stringify({ responseId }),
  });

  const payload = await res.json().catch(() => ({}));
  if (!res.ok) {
    return {
      ok: false,
      errorMessage: payload?.error || 'Retry failed',
    };
  }
  return {
    ok: Boolean(payload?.ok),
    status: payload?.status,
    errorMessage: payload?.errorMessage,
  };
}

export async function saveCountdownSettings(
  targetDate: string | null,
  label: string | null,
): Promise<void> {
  if (!isSupabaseConfigured || !supabase) {
    if (import.meta.env.DEV) {
      const token = getDevAdminToken();
      if (!token) throw new Error('Unauthorized');
      const res = await fetch('/__dev-auth/admin-save-settings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ targetDate, label }),
      });
      if (!res.ok) throw new Error('Failed to save settings');
      return;
    }
    throw new Error('Supabase is not configured');
  }

  const now = new Date().toISOString();
  const rows = [
    {
      setting_key: 'countdown_target_date',
      setting_value: targetDate,
      updated_at: now,
    },
    {
      setting_key: 'countdown_label',
      setting_value: label,
      updated_at: now,
    },
  ];

  const { error } = await supabase
    .from('site_settings')
    .upsert(rows, { onConflict: 'setting_key' });

  if (error) throw error;
}
