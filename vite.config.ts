import crypto from 'node:crypto';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { defineConfig, loadEnv, Plugin } from 'vite';
import react from '@vitejs/plugin-react';

interface DevResponseRecord {
  id: string;
  visitor_session_id: string | null;
  client_submission_id?: string | null;
  language: 'en' | 'hi' | 'mr';
  answer_1: string;
  answer_2: string;
  answer_3: string;
  personal_message: string | null;
  quiz_answers: Record<string, string> | null;
  created_at: string;
  is_read: boolean;
}

function localVisitorAuthDevPlugin(env: Record<string, string>): Plugin {
  const visitorSessions = new Map<string, { tokenHash: string; expiresAtMs: number }>();
  const adminSessions = new Map<string, { tokenHash: string; expiresAtMs: number }>();
  const attempts = new Map<string, { count: number; windowStart: number; blockedUntil: number }>();
  const devResponses: DevResponseRecord[] = [];
  let devCountdownDate: string | null = null;
  let devCountdownLabel: string | null = null;

  const sha256 = (value: string) =>
    crypto.createHash('sha256').update(value, 'utf8').digest();

  const constantTimeEqual = (a: string, b: string) =>
    crypto.timingSafeEqual(sha256(a), sha256(b));

  const signToken = (
    role: 'visitor' | 'admin',
    sessionId: string,
    expiresAtMs: number,
    secret: string,
  ) => {
    const nonce = crypto.randomBytes(24).toString('base64url');
    const payload = `${role}.${sessionId}.${expiresAtMs}.${nonce}`;
    const sig = crypto.createHmac('sha256', secret).update(payload).digest('base64url');
    return `${payload}.${sig}`;
  };

  const verifyToken = (
    token: string,
    expectedRole: 'visitor' | 'admin',
    secret: string,
    store: Map<string, { tokenHash: string; expiresAtMs: number }>,
  ) => {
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
    const expectedSig = crypto.createHmac('sha256', secret).update(payload).digest('base64url');
    if (!constantTimeEqual(sig, expectedSig)) return null;
    const stored = store.get(sessionId);
    if (!stored || stored.expiresAtMs <= Date.now()) return null;
    if (!constantTimeEqual(sha256(token).toString('hex'), stored.tokenHash)) return null;
    return { sessionId, expiresAtMs };
  };

  const sendJson = (res: ServerResponse, statusCode: number, data: unknown) => {
    res.statusCode = statusCode;
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Cache-Control', 'no-store');
    res.end(JSON.stringify(data));
  };

  const readJsonBody = (req: IncomingMessage): Promise<Record<string, unknown> | null> =>
    new Promise((resolve) => {
      let raw = '';
      req.on('data', (chunk: Buffer | string) => {
        raw += String(chunk);
      });
      req.on('end', () => {
        try {
          resolve(raw ? (JSON.parse(raw) as Record<string, unknown>) : {});
        } catch {
          resolve(null);
        }
      });
    });

  return {
    name: 'local-visitor-auth-dev-only',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use('/__dev-auth', async (req, res, next) => {
        const visitorSecret = env.VISITOR_SESSION_SECRET || 'local-dev-fallback-secret';
        const adminSecret = env.ADMIN_SESSION_SECRET || 'local-dev-admin-fallback-secret';
        const urlPath = (req.url || '').split('?')[0];

        if (req.method === 'GET' && urlPath === '/settings') {
          sendJson(res, 200, {
            targetDate: devCountdownDate,
            label: devCountdownLabel,
          });
          return;
        }

        const adminAuthHeader = req.headers.authorization;
        const adminToken =
          typeof adminAuthHeader === 'string' && adminAuthHeader.startsWith('Bearer ')
            ? adminAuthHeader.slice(7)
            : '';

        if (req.method === 'GET' && urlPath === '/admin-responses') {
          if (!adminToken || !verifyToken(adminToken, 'admin', adminSecret, adminSessions)) {
            sendJson(res, 401, { error: 'Unauthorized' });
            return;
          }
          sendJson(res, 200, { responses: devResponses });
          return;
        }

        if (req.method !== 'POST') {
          next();
          return;
        }

        const body = await readJsonBody(req);
        if (!body) {
          sendJson(res, 400, { error: 'Invalid JSON' });
          return;
        }

        // 1. Visitor password verify
        if (urlPath === '/verify') {
          const expectedPassword = env.VISITOR_ACCESS_PASSWORD;
          if (!expectedPassword) {
            sendJson(res, 500, { error: 'VISITOR_ACCESS_PASSWORD not set in .env.local' });
            return;
          }

          const ip = `visitor:${req.socket.remoteAddress || 'local'}`;
          const now = Date.now();
          const windowMs = 15 * 60 * 1000;
          const entry = attempts.get(ip);

          if (entry && entry.blockedUntil > now) {
            sendJson(res, 429, { error: 'rate_limited' });
            return;
          }

          const password = typeof body.password === 'string' ? body.password : '';
          if (!password || !constantTimeEqual(password, expectedPassword)) {
            const expired = !entry || now - entry.windowStart > windowMs;
            const nextCount = expired ? 1 : entry.count + 1;
            attempts.set(ip, {
              count: nextCount,
              windowStart: expired ? now : entry.windowStart,
              blockedUntil: nextCount > 8 ? now + windowMs : 0,
            });
            sendJson(res, nextCount > 8 ? 429 : 401, {
              error: nextCount > 8 ? 'rate_limited' : 'invalid_password',
            });
            return;
          }

          attempts.delete(ip);
          const sessionId = crypto.randomUUID();
          const expiresAtMs = now + 24 * 60 * 60 * 1000;
          const sessionToken = signToken('visitor', sessionId, expiresAtMs, visitorSecret);
          visitorSessions.set(sessionId, {
            tokenHash: sha256(sessionToken).toString('hex'),
            expiresAtMs,
          });

          sendJson(res, 200, {
            authenticated: true,
            sessionToken,
            expiresAt: new Date(expiresAtMs).toISOString(),
          });
          return;
        }

        // 2. Visitor session validate
        if (urlPath === '/validate') {
          const headerToken = req.headers['x-visitor-session'];
          const token =
            typeof headerToken === 'string'
              ? headerToken
              : typeof body.sessionToken === 'string'
                ? body.sessionToken
                : '';

          const verified = token
            ? verifyToken(token, 'visitor', visitorSecret, visitorSessions)
            : null;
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

        // 3. Visitor response submission (dev store)
        if (urlPath === '/submit-response') {
          const headerToken = req.headers['x-visitor-session'];
          const token = typeof headerToken === 'string' ? headerToken : '';
          const verified = token
            ? verifyToken(token, 'visitor', visitorSecret, visitorSessions)
            : null;
          if (!verified) {
            sendJson(res, 401, { error: 'session_expired' });
            return;
          }

          const clientSubId =
            typeof body.client_submission_id === 'string'
              ? body.client_submission_id
              : null;
          if (clientSubId) {
            const existing = devResponses.find((r) => r.client_submission_id === clientSubId);
            if (existing) {
              sendJson(res, 200, { ok: true, id: existing.id, duplicate: true });
              return;
            }
          }

          const answer1 = typeof body.answer_1 === 'string' ? body.answer_1.trim() : '';
          const answer2 = typeof body.answer_2 === 'string' ? body.answer_2.trim() : '';
          const answer3 = typeof body.answer_3 === 'string' ? body.answer_3.trim() : '';
          if (!answer1 || !answer2 || !answer3) {
            sendJson(res, 400, { error: 'Missing required fields' });
            return;
          }

          const lang = body.language === 'hi' || body.language === 'mr' ? body.language : 'en';
          const newRecord: DevResponseRecord = {
            id: crypto.randomUUID(),
            visitor_session_id: verified.sessionId,
            client_submission_id: clientSubId,
            language: lang,
            answer_1: answer1.slice(0, 200),
            answer_2: answer2.slice(0, 200),
            answer_3: answer3.slice(0, 200),
            personal_message:
              typeof body.personal_message === 'string' && body.personal_message.trim()
                ? body.personal_message.trim().slice(0, 5000)
                : null,
            quiz_answers:
              body.quiz_answers && typeof body.quiz_answers === 'object'
                ? (body.quiz_answers as Record<string, string>)
                : null,
            created_at: new Date().toISOString(),
            is_read: false,
          };

          devResponses.unshift(newRecord);
          sendJson(res, 201, { ok: true, id: newRecord.id });
          return;
        }

        // 4. Admin login (username + password verified server-side in Node)
        if (urlPath === '/admin-login') {
          const expectedUser = env.ADMIN_USERNAME;
          const expectedPass = env.ADMIN_PASSWORD;
          if (!expectedUser || !expectedPass) {
            sendJson(res, 500, { error: 'Admin credentials not configured in .env.local' });
            return;
          }

          const ip = `admin:${req.socket.remoteAddress || 'local'}`;
          const now = Date.now();
          const windowMs = 15 * 60 * 1000;
          const entry = attempts.get(ip);

          if (entry && entry.blockedUntil > now) {
            sendJson(res, 429, { error: 'rate_limited' });
            return;
          }

          const identifier =
            typeof body.identifier === 'string' ? body.identifier.trim().toLowerCase() : '';
          const password = typeof body.password === 'string' ? body.password : '';

          const validUser =
            identifier.length > 0 && constantTimeEqual(identifier, expectedUser.toLowerCase());
          const validPass = password.length > 0 && constantTimeEqual(password, expectedPass);

          if (!validUser || !validPass) {
            const expired = !entry || now - entry.windowStart > windowMs;
            const nextCount = expired ? 1 : entry.count + 1;
            attempts.set(ip, {
              count: nextCount,
              windowStart: expired ? now : entry.windowStart,
              blockedUntil: nextCount > 8 ? now + windowMs : 0,
            });
            sendJson(res, 401, { error: 'invalid_credentials' });
            return;
          }

          attempts.delete(ip);
          const sessionId = crypto.randomUUID();
          const expiresAtMs = now + 12 * 60 * 60 * 1000;
          const token = signToken('admin', sessionId, expiresAtMs, adminSecret);
          adminSessions.set(sessionId, {
            tokenHash: sha256(token).toString('hex'),
            expiresAtMs,
          });

          sendJson(res, 200, {
            authenticated: true,
            adminToken: token,
            expiresAt: new Date(expiresAtMs).toISOString(),
          });
          return;
        }

        // 5. Admin session check
        if (urlPath === '/admin-session') {
          const verified = adminToken
            ? verifyToken(adminToken, 'admin', adminSecret, adminSessions)
            : null;
          sendJson(res, verified ? 200 : 401, { valid: Boolean(verified) });
          return;
        }

        // 6. Admin logout
        if (urlPath === '/admin-logout') {
          const verified = adminToken
            ? verifyToken(adminToken, 'admin', adminSecret, adminSessions)
            : null;
          if (verified) {
            adminSessions.delete(verified.sessionId);
          }
          sendJson(res, 200, { ok: true });
          return;
        }

        // 7. Admin response actions (toggle read / delete / settings)
        if (!adminToken || !verifyToken(adminToken, 'admin', adminSecret, adminSessions)) {
          sendJson(res, 401, { error: 'Unauthorized' });
          return;
        }

        if (urlPath === '/admin-toggle-read') {
          const id = typeof body.id === 'string' ? body.id : '';
          const isRead = Boolean(body.isRead);
          const item = devResponses.find((r) => r.id === id);
          if (item) item.is_read = isRead;
          sendJson(res, 200, { ok: true });
          return;
        }

        if (urlPath === '/admin-delete-response') {
          const id = typeof body.id === 'string' ? body.id : '';
          const idx = devResponses.findIndex((r) => r.id === id);
          if (idx >= 0) devResponses.splice(idx, 1);
          sendJson(res, 200, { ok: true });
          return;
        }

        if (urlPath === '/admin-save-settings') {
          devCountdownDate = typeof body.targetDate === 'string' ? body.targetDate : null;
          devCountdownLabel = typeof body.label === 'string' ? body.label : null;
          sendJson(res, 200, { ok: true });
          return;
        }

        next();
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');

  return {
    plugins: [react(), localVisitorAuthDevPlugin(env)],
    build: {
      rollupOptions: {
        output: {
          manualChunks: {
            'vendor-react': ['react', 'react-dom', 'react-router-dom'],
            'vendor-motion': ['framer-motion'],
            'vendor-supabase': ['@supabase/supabase-js'],
            'vendor-icons': ['lucide-react'],
          },
        },
      },
    },
  };
});
