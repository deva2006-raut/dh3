import { createClient, SupabaseClient } from 'https://esm.sh/@supabase/supabase-js@2.47.10';

const encoder = new TextEncoder();

export function createServiceClient(): SupabaseClient {
  const url = Deno.env.get('SUPABASE_URL');
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (!url || !serviceKey) {
    throw new Error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY');
  }
  return createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export function getClientIp(req: Request): string {
  const cfIp = req.headers.get('cf-connecting-ip');
  if (cfIp) return cfIp.trim();
  const forwarded = req.headers.get('x-forwarded-for');
  if (forwarded) {
    return forwarded.split(',')[0].trim();
  }
  return req.headers.get('x-real-ip') || 'unknown';
}

export async function sha256Hex(value: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', encoder.encode(value));
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export async function constantTimeCompare(a: string, b: string): Promise<boolean> {
  const hashA = await crypto.subtle.digest('SHA-256', encoder.encode(a));
  const hashB = await crypto.subtle.digest('SHA-256', encoder.encode(b));
  const bytesA = new Uint8Array(hashA);
  const bytesB = new Uint8Array(hashB);
  let diff = 0;
  for (let i = 0; i < bytesA.length; i++) {
    diff |= bytesA[i] ^ bytesB[i];
  }
  return diff === 0;
}

function toBase64Url(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

async function signValue(payload: string, secret: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const sig = await crypto.subtle.sign('HMAC', key, encoder.encode(payload));
  return toBase64Url(new Uint8Array(sig));
}

export async function createSignedSessionToken(
  sessionId: string,
  expiresAtMs: number,
  secret: string,
): Promise<string> {
  const randomNonce = toBase64Url(crypto.getRandomValues(new Uint8Array(24)));
  const payload = `${sessionId}.${expiresAtMs}.${randomNonce}`;
  const sig = await signValue(payload, secret);
  return `${payload}.${sig}`;
}

export async function verifySignedSessionToken(
  token: string,
  secret: string,
): Promise<{ sessionId: string; expiresAtMs: number } | null> {
  const parts = token.split('.');
  if (parts.length !== 4) return null;
  const [sessionId, expStr, nonce, sig] = parts;
  if (!sessionId || !expStr || !nonce || !sig) return null;

  const expiresAtMs = Number(expStr);
  if (!Number.isFinite(expiresAtMs) || expiresAtMs <= Date.now()) {
    return null;
  }

  const payload = `${sessionId}.${expStr}.${nonce}`;
  const expectedSig = await signValue(payload, secret);
  const valid = await constantTimeCompare(sig, expectedSig);
  if (!valid) return null;

  return { sessionId, expiresAtMs };
}

export function sanitizePlainText(input: unknown, maxLength: number): string {
  if (typeof input !== 'string') return '';
  // Strip null bytes and non-printable control chars while preserving newlines & Unicode (Hindi/Marathi/Emoji)
  const cleaned = input
    .replace(/\u0000/g, '')
    .replace(/[\u0001-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim();
  return cleaned.slice(0, maxLength);
}

export async function checkRateLimit(
  supabase: SupabaseClient,
  rateKey: string,
  maxAttempts: number,
  windowMs: number,
  blockDurationMs: number,
): Promise<{ allowed: boolean; retryAfterSeconds?: number }> {
  const now = new Date();
  const { data: existing } = await supabase
    .from('auth_rate_limits')
    .select('*')
    .eq('rate_key', rateKey)
    .maybeSingle();

  if (existing?.blocked_until) {
    const blockedUntil = new Date(existing.blocked_until);
    if (blockedUntil > now) {
      return {
        allowed: false,
        retryAfterSeconds: Math.ceil((blockedUntil.getTime() - now.getTime()) / 1000),
      };
    }
  }

  const windowStart = existing?.window_started_at
    ? new Date(existing.window_started_at)
    : now;
  const windowExpired = now.getTime() - windowStart.getTime() > windowMs;

  const nextAttempts = windowExpired ? 1 : (existing?.attempts ?? 0) + 1;
  const nextWindowStart = windowExpired ? now.toISOString() : windowStart.toISOString();
  const shouldBlock = nextAttempts > maxAttempts;
  const blockedUntil = shouldBlock
    ? new Date(now.getTime() + blockDurationMs).toISOString()
    : null;

  await supabase.from('auth_rate_limits').upsert({
    rate_key: rateKey,
    attempts: nextAttempts,
    window_started_at: nextWindowStart,
    blocked_until: blockedUntil,
  });

  if (shouldBlock) {
    return {
      allowed: false,
      retryAfterSeconds: Math.ceil(blockDurationMs / 1000),
    };
  }

  return { allowed: true };
}

export async function clearRateLimit(
  supabase: SupabaseClient,
  rateKey: string,
): Promise<void> {
  await supabase.from('auth_rate_limits').delete().eq('rate_key', rateKey);
}
