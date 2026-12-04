import crypto from 'node:crypto';
import type { IncomingMessage, ServerResponse } from 'node:http';

type Req = IncomingMessage & {
  body?: unknown;
  url?: string;
};

const encoder = new TextEncoder();

function sha256(value: string): Buffer {
  return crypto.createHash('sha256').update(value, 'utf8').digest();
}

function constantTimeEqual(a: string, b: string): boolean {
  return crypto.timingSafeEqual(sha256(a), sha256(b));
}

function signToken(
  role: 'visitor' | 'admin',
  sessionId: string,
  expiresAtMs: number,
  secret: string,
): string {
  const nonce = crypto.randomBytes(24).toString('base64url');
  const payload = `${role}.${sessionId}.${expiresAtMs}.${nonce}`;
  const sig = crypto
    .createHmac('sha256', encoder.encode(secret))
    .update(payload)
    .digest('base64url');
  return `${payload}.${sig}`;
}

function verifyToken(
  token: string,
  expectedRole: 'visitor' | 'admin',
  secret: string,
): { sessionId: string; expiresAtMs: number } | null {
  const parts = token.split('.');
  if (parts.length !== 5) return null;
  const [role, sessionId, expStr, nonce, sig] = parts;
  const expiresAtMs = Number(expStr);
  if (
    role !== expectedRole ||
    !sessionId ||
    !nonce ||
    !sig ||
    !Number.isFinite(expiresAtMs) ||
    expiresAtMs <= Date.now()
  ) {
    return null;
  }
  const payload = `${role}.${sessionId}.${expStr}.${nonce}`;
  const expectedSig = crypto
    .createHmac('sha256', encoder.encode(secret))
    .update(payload)
    .digest('base64url');
  if (!constantTimeEqual(sig, expectedSig)) return null;
  return { sessionId, expiresAtMs };
}

function sendJson(res: ServerResponse, statusCode: number, data: unknown): void {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(data));
}

async function readBody(req: Req): Promise<Record<string, unknown>> {
  if (req.body && typeof req.body === 'object') {
    return req.body as Record<string, unknown>;
  }
  if (typeof req.body === 'string') {
    try {
      return JSON.parse(req.body) as Record<string, unknown>;
    } catch {
      return {};
    }
  }
  return new Promise((resolve) => {
    let raw = '';
    req.on('data', (chunk: Buffer | string) => {
      raw += String(chunk);
    });
    req.on('end', () => {
      try {
        resolve(raw ? (JSON.parse(raw) as Record<string, unknown>) : {});
      } catch {
        resolve({});
      }
    });
  });
}

export default async function handler(req: Req, res: ServerResponse): Promise<void> {
  const parsedUrl = new URL(req.url || '/api/auth', 'http://localhost');
  const action = parsedUrl.searchParams.get('action') || '';

  const visitorSecret =
    process.env.VISITOR_SESSION_SECRET || 'fallback-visitor-hmac-secret-set-in-env';
  const adminSecret =
    process.env.ADMIN_SESSION_SECRET || 'fallback-admin-hmac-secret-set-in-env';

  if (req.method === 'GET' && action === 'settings') {
    sendJson(res, 200, { targetDate: null, label: null });
    return;
  }

  const authHeader = req.headers.authorization;
  const adminBearer =
    typeof authHeader === 'string' && authHeader.startsWith('Bearer ')
      ? authHeader.slice(7)
      : '';

  if (req.method === 'GET' && action === 'admin-responses') {
    if (!adminBearer || !verifyToken(adminBearer, 'admin', adminSecret)) {
      sendJson(res, 401, { error: 'Unauthorized' });
      return;
    }
    sendJson(res, 200, { responses: [] });
    return;
  }

  if (req.method !== 'POST') {
    sendJson(res, 405, { error: 'Method not allowed' });
    return;
  }

  const body = await readBody(req);

  if (action === 'verify') {
    const expectedPassword = process.env.VISITOR_ACCESS_PASSWORD;
    if (!expectedPassword) {
      sendJson(res, 500, { error: 'VISITOR_ACCESS_PASSWORD not configured' });
      return;
    }
    const password = typeof body.password === 'string' ? body.password : '';
    if (!password || !constantTimeEqual(password, expectedPassword)) {
      sendJson(res, 401, { error: 'invalid_password' });
      return;
    }
    const sessionId = crypto.randomUUID();
    const expiresAtMs = Date.now() + 24 * 60 * 60 * 1000;
    const sessionToken = signToken('visitor', sessionId, expiresAtMs, visitorSecret);
    sendJson(res, 200, {
      authenticated: true,
      sessionToken,
      expiresAt: new Date(expiresAtMs).toISOString(),
    });
    return;
  }

  if (action === 'validate') {
    const headerToken = req.headers['x-visitor-session'];
    const token =
      typeof headerToken === 'string'
        ? headerToken
        : typeof body.sessionToken === 'string'
          ? body.sessionToken
          : '';
    const verified = token ? verifyToken(token, 'visitor', visitorSecret) : null;
    if (!verified) {
      sendJson(res, 401, { valid: false });
      return;
    }
    sendJson(res, 200, {
      valid: true,
      expiresAt: new Date(verified.expiresAtMs).toISOString(),
    });
    return;
  }

  if (action === 'submit-response') {
    const headerToken = req.headers['x-visitor-session'];
    const token = typeof headerToken === 'string' ? headerToken : '';
    if (!token || !verifyToken(token, 'visitor', visitorSecret)) {
      sendJson(res, 401, { error: 'session_expired' });
      return;
    }
    // Without Supabase database configured, do not pretend responses are stored persistently
    sendJson(res, 503, { error: 'supabase_not_configured' });
    return;
  }

  if (action === 'admin-login') {
    const expectedUser = process.env.ADMIN_USERNAME;
    const expectedPass = process.env.ADMIN_PASSWORD;
    if (!expectedUser || !expectedPass) {
      sendJson(res, 500, { error: 'Admin credentials not configured' });
      return;
    }
    const identifier =
      typeof body.identifier === 'string' ? body.identifier.trim().toLowerCase() : '';
    const password = typeof body.password === 'string' ? body.password : '';
    const validUser =
      identifier.length > 0 && constantTimeEqual(identifier, expectedUser.toLowerCase());
    const validPass = password.length > 0 && constantTimeEqual(password, expectedPass);

    if (!validUser || !validPass) {
      sendJson(res, 401, { error: 'invalid_credentials' });
      return;
    }
    const sessionId = crypto.randomUUID();
    const expiresAtMs = Date.now() + 12 * 60 * 60 * 1000;
    const adminToken = signToken('admin', sessionId, expiresAtMs, adminSecret);
    sendJson(res, 200, {
      authenticated: true,
      adminToken,
      expiresAt: new Date(expiresAtMs).toISOString(),
    });
    return;
  }

  if (action === 'admin-session') {
    const verified = adminBearer ? verifyToken(adminBearer, 'admin', adminSecret) : null;
    sendJson(res, verified ? 200 : 401, { valid: Boolean(verified) });
    return;
  }

  if (action === 'admin-logout') {
    sendJson(res, 200, { ok: true });
    return;
  }

  sendJson(res, 404, { error: 'Unknown action' });
}
