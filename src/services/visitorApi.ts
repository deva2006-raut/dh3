import { getEdgeFunctionUrl, isSupabaseConfigured, supabase } from './supabaseClient';
import type { Language, QuizAnswersPayload } from '../types';

export interface VerifyPasswordResult {
  ok: boolean;
  sessionToken?: string;
  expiresAt?: string;
  errorType?: 'invalid' | 'rate_limited' | 'network' | 'config';
}

export async function verifyVisitorPassword(
  password: string,
): Promise<VerifyPasswordResult> {
  if (!isSupabaseConfigured) {
    if (import.meta.env.DEV) {
      try {
        const res = await fetch('/__dev-auth/verify', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ password }),
        });
        const payload = await res.json().catch(() => ({}));
        if (res.status === 429) return { ok: false, errorType: 'rate_limited' };
        if (res.status === 401) return { ok: false, errorType: 'invalid' };
        if (res.status >= 500) return { ok: false, errorType: 'config' };
        if (!res.ok || !payload?.sessionToken) return { ok: false, errorType: 'invalid' };
        return {
          ok: true,
          sessionToken: payload.sessionToken as string,
          expiresAt: payload.expiresAt as string,
        };
      } catch {
        return { ok: false, errorType: 'network' };
      }
    }
    return { ok: false, errorType: 'config' };
  }

  try {
    const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;
    const response = await fetch(getEdgeFunctionUrl('verify-visitor-password'), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: anonKey,
        Authorization: `Bearer ${anonKey}`,
      },
      body: JSON.stringify({ password }),
    });

    const payload = await response.json().catch(() => ({}));

    if (response.status === 429) {
      return { ok: false, errorType: 'rate_limited' };
    }

    if (response.status === 401) {
      return { ok: false, errorType: 'invalid' };
    }

    if (response.status >= 500) {
      return { ok: false, errorType: 'config' };
    }

    if (!response.ok || !payload?.sessionToken) {
      return { ok: false, errorType: 'invalid' };
    }

    return {
      ok: true,
      sessionToken: payload.sessionToken as string,
      expiresAt: payload.expiresAt as string,
    };
  } catch {
    return { ok: false, errorType: 'network' };
  }
}

export async function validateVisitorSession(sessionToken: string): Promise<boolean> {
  if (!sessionToken) return false;

  if (!isSupabaseConfigured) {
    if (import.meta.env.DEV) {
      try {
        const res = await fetch('/__dev-auth/validate', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-visitor-session': sessionToken,
          },
          body: JSON.stringify({}),
        });
        if (!res.ok) return false;
        const payload = await res.json().catch(() => ({}));
        return payload?.valid === true;
      } catch {
        return false;
      }
    }
    return false;
  }

  try {
    const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;
    const response = await fetch(getEdgeFunctionUrl('validate-visitor-session'), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: anonKey,
        Authorization: `Bearer ${anonKey}`,
        'x-visitor-session': sessionToken,
      },
      body: JSON.stringify({}),
    });

    if (!response.ok) return false;
    const payload = await response.json().catch(() => ({}));
    return payload?.valid === true;
  } catch {
    return false;
  }
}

export interface SubmitResponseInput {
  sessionToken: string;
  clientSubmissionId: string;
  language: Language;
  answer_1: string;
  answer_2: string;
  answer_3: string;
  personal_message: string;
  quiz_answers?: QuizAnswersPayload | null;
}

export interface SubmitResponseResult {
  ok: boolean;
  id?: string;
  errorType?: 'session_expired' | 'validation' | 'rate_limited' | 'network';
}

export async function submitApologyResponse(
  input: SubmitResponseInput,
): Promise<SubmitResponseResult> {
  if (!isSupabaseConfigured) {
    if (import.meta.env.DEV) {
      try {
        const res = await fetch('/__dev-auth/submit-response', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-visitor-session': input.sessionToken,
          },
          body: JSON.stringify({
            client_submission_id: input.clientSubmissionId,
            language: input.language,
            answer_1: input.answer_1,
            answer_2: input.answer_2,
            answer_3: input.answer_3,
            personal_message: input.personal_message,
            quiz_answers: input.quiz_answers ?? null,
          }),
        });
        if (res.status === 401) return { ok: false, errorType: 'session_expired' };
        if (res.status === 400) return { ok: false, errorType: 'validation' };
        if (!res.ok) return { ok: false, errorType: 'network' };
        const payload = await res.json().catch(() => ({}));
        return { ok: true, id: payload?.id as string | undefined };
      } catch {
        return { ok: false, errorType: 'network' };
      }
    }
    return { ok: false, errorType: 'network' };
  }

  try {
    const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;
    const response = await fetch(getEdgeFunctionUrl('submit-response'), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: anonKey,
        Authorization: `Bearer ${anonKey}`,
        'x-visitor-session': input.sessionToken,
      },
      body: JSON.stringify({
        client_submission_id: input.clientSubmissionId,
        language: input.language,
        answer_1: input.answer_1,
        answer_2: input.answer_2,
        answer_3: input.answer_3,
        personal_message: input.personal_message,
        quiz_answers: input.quiz_answers ?? null,
      }),
    });

    if (response.status === 401) {
      return { ok: false, errorType: 'session_expired' };
    }
    if (response.status === 429) {
      return { ok: false, errorType: 'rate_limited' };
    }
    if (response.status === 400) {
      return { ok: false, errorType: 'validation' };
    }
    if (!response.ok) {
      return { ok: false, errorType: 'network' };
    }

    const payload = await response.json().catch(() => ({}));
    return { ok: true, id: payload?.id as string | undefined };
  } catch {
    return { ok: false, errorType: 'network' };
  }
}

export async function fetchCountdownSettings(): Promise<{
  targetDate: string | null;
  label: string | null;
}> {
  if (!supabase) {
    if (import.meta.env.DEV) {
      try {
        const res = await fetch('/__dev-auth/settings');
        if (!res.ok) return { targetDate: null, label: null };
        const payload = await res.json().catch(() => ({}));
        return {
          targetDate: (payload?.targetDate as string) || null,
          label: (payload?.label as string) || null,
        };
      } catch {
        return { targetDate: null, label: null };
      }
    }
    return { targetDate: null, label: null };
  }

  try {
    const { data, error } = await supabase
      .from('site_settings')
      .select('setting_key, setting_value')
      .in('setting_key', ['countdown_target_date', 'countdown_label']);

    if (error || !data) {
      return { targetDate: null, label: null };
    }

    const dateRow = data.find((r) => r.setting_key === 'countdown_target_date');
    const labelRow = data.find((r) => r.setting_key === 'countdown_label');

    return {
      targetDate: dateRow?.setting_value || null,
      label: labelRow?.setting_value || null,
    };
  } catch {
    return { targetDate: null, label: null };
  }
}
