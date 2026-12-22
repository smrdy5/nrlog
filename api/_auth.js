import crypto from 'node:crypto';

export const SESSION_TTL_MS = 6 * 60 * 60 * 1000; // 6 hours
export const DEFAULT_SHEET_ID = '1s9deKKruMN08iHkDWPhG7ACDEYbUBKO8R3x8cHrGCH0';
export const DEFAULT_USERS_SHEET = 'USERS';

// Ephemeral fallback secret for local dev when SESSION_SECRET isn't configured yet.
// Always set SESSION_SECRET in Vercel Project Settings -> Environment Variables.
let ephemeralSecret = null;

function getSessionSecret() {
  if (process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 16) {
    return process.env.SESSION_SECRET;
  }
  if (!ephemeralSecret) {
    ephemeralSecret = crypto.randomBytes(32).toString('hex');
    console.warn(
      '[FlowSpace Auth] SESSION_SECRET not set (or <16 chars). Using ephemeral secret; set SESSION_SECRET in Vercel for persistent 6h tokens across instances.'
    );
  }
  return ephemeralSecret;
}

export function getSheetId() {
  return process.env.GOOGLE_SHEET_ID || DEFAULT_SHEET_ID;
}

export function getUsersSheetName() {
  return process.env.GOOGLE_USERS_SHEET || DEFAULT_USERS_SHEET;
}

export function getAppsScriptUrl() {
  return (process.env.APPS_SCRIPT_URL || '').trim();
}

export function setSecurityHeaders(res) {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('X-Content-Type-Options', 'nosniff');
}

export function parseRequestBody(req) {
  if (!req.body) return {};
  if (typeof req.body === 'object') return req.body;
  try {
    return JSON.parse(req.body);
  } catch {
    return {};
  }
}

function base64UrlEncode(input) {
  const buf = Buffer.isBuffer(input) ? input : Buffer.from(input, 'utf8');
  return buf.toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function base64UrlDecode(str) {
  let padded = str.replace(/-/g, '+').replace(/_/g, '/');
  while (padded.length % 4) padded += '=';
  return Buffer.from(padded, 'base64');
}

export function safeEqual(a, b) {
  const bufA = Buffer.from(String(a), 'utf8');
  const bufB = Buffer.from(String(b), 'utf8');
  const len = Math.max(bufA.length, bufB.length, 1);
  const padA = Buffer.alloc(len);
  const padB = Buffer.alloc(len);
  bufA.copy(padA);
  bufB.copy(padB);
  return crypto.timingSafeEqual(padA, padB) && bufA.length === bufB.length;
}

export function verifyPassword(inputPassword, storedPassword) {
  if (storedPassword === undefined || storedPassword === null) return false;
  const candidate = String(inputPassword ?? '');
  const stored = String(storedPassword).trim();
  if (!stored || !candidate) return false;

  // Supports SHA-256 hashes formatted as "sha256:<hex>"
  if (stored.toLowerCase().startsWith('sha256:')) {
    const expectedHex = stored.slice(7).trim().toLowerCase();
    const digestHex = crypto.createHash('sha256').update(candidate, 'utf8').digest('hex');
    return safeEqual(digestHex, expectedHex);
  }

  // Fallback for existing plaintext rows in the USERS sheet
  return safeEqual(candidate, stored);
}

export function createSessionToken(user) {
  const now = Date.now();
  const expiresAt = now + SESSION_TTL_MS;
  const payload = {
    jti: crypto.randomBytes(12).toString('hex'),
    iat: now,
    exp: expiresAt,
    sub: user.userId || user.email,
    user: sanitizeUser(user),
  };
  const encodedPayload = base64UrlEncode(JSON.stringify(payload));
  const signature = base64UrlEncode(
    crypto.createHmac('sha256', getSessionSecret()).update(encodedPayload).digest()
  );
  return {
    token: `${encodedPayload}.${signature}`,
    expiresAt,
  };
}

export function verifySessionToken(token) {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encodedPayload, receivedSig] = parts;
  if (!encodedPayload || !receivedSig) return null;

  const expectedSig = base64UrlEncode(
    crypto.createHmac('sha256', getSessionSecret()).update(encodedPayload).digest()
  );
  if (!safeEqual(receivedSig, expectedSig)) return null;

  try {
    const payload = JSON.parse(base64UrlDecode(encodedPayload).toString('utf8'));
    if (!payload.exp || Date.now() > payload.exp) return null;
    return payload;
  } catch {
    return null;
  }
}

export function extractBearerToken(req) {
  const auth = req.headers?.authorization || req.headers?.Authorization || '';
  if (typeof auth === 'string' && auth.toLowerCase().startsWith('bearer ')) {
    return auth.slice(7).trim();
  }
  const body = parseRequestBody(req);
  if (body && typeof body.token === 'string') return body.token.trim();
  return '';
}

export function sanitizeUser(raw) {
  return {
    userId: String(raw.userId || raw.UserID || '').trim(),
    name: String(raw.name || raw.Name || '').trim() || 'FlowSpace Member',
    email: String(raw.email || raw.Email || '').trim(),
    role: String(raw.role || raw.Role || 'Member').trim() || 'Member',
    avatar: String(raw.avatar || raw.Avatar || '').trim(),
    telegramLinked: Boolean(String(raw.telegramChatId || raw.TelegramChatId || '').trim()),
  };
}

export function isRowActive(row) {
  const statusVal = row.active ?? row.Active ?? row.status ?? row.Status;
  if (statusVal === undefined || statusVal === null || String(statusVal).trim() === '') {
    return true;
  }
  const normalized = String(statusVal).trim().toLowerCase();
  return !['false', '0', 'no', 'disabled', 'inactive', 'revoked', 'suspended'].includes(normalized);
}

// RFC-4180 CSV parser supporting quoted fields & embedded commas/newlines
export function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i += 1;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(field);
      field = '';
    } else if (ch === '\r') {
      if (text[i + 1] === '\n') i += 1;
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else if (ch === '\n') {
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else {
      field += ch;
    }
  }
  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  return rows;
}

function rowsToObjects(rows) {
  if (!rows.length) return [];
  const headers = rows[0].map((h) => String(h || '').trim());
  return rows.slice(1).map((cols) => {
    const obj = {};
    headers.forEach((h, idx) => {
      if (h) obj[h] = cols[idx] !== undefined ? cols[idx] : '';
    });
    return obj;
  });
}

// Pure Node Google Service Account OAuth2 token exchange (zero external deps)
async function getGoogleAccessToken() {
  const email = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;
  const rawKey = process.env.GOOGLE_PRIVATE_KEY;
  if (!email || !rawKey) return null;

  const privateKey = rawKey.replace(/\\n/g, '\n');
  const nowSec = Math.floor(Date.now() / 1000);
  const header = base64UrlEncode(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const claim = base64UrlEncode(
    JSON.stringify({
      iss: email,
      scope: 'https://www.googleapis.com/auth/spreadsheets.readonly',
      aud: 'https://oauth2.googleapis.com/token',
      exp: nowSec + 3600,
      iat: nowSec,
    })
  );
  const unsigned = `${header}.${claim}`;
  const signer = crypto.createSign('RSA-SHA256');
  signer.update(unsigned);
  const signature = base64UrlEncode(signer.sign(privateKey));
  const jwt = `${unsigned}.${signature}`;

  const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion: jwt,
    }),
  });

  if (!tokenRes.ok) {
    throw new Error('Failed to authenticate Google Service Account');
  }
  const tokenData = await tokenRes.json();
  return tokenData.access_token;
}

export async function fetchUsersFromSheet() {
  const sheetId = getSheetId();
  const sheetName = getUsersSheetName();

  // Mode 1: Private Google Sheets API v4 via Service Account (Recommended for Vercel direct mode)
  const accessToken = await getGoogleAccessToken();
  if (accessToken) {
    const range = encodeURIComponent(`${sheetName}!A1:Z500`);
    const url = `https://sheets.googleapis.com/v4/spreadsheets/${sheetId}/values/${range}`;
    const res = await fetch(url, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    if (!res.ok) {
      throw new Error(`Sheets API returned ${res.status}`);
    }
    const json = await res.json();
    return {
      source: 'sheets-api',
      users: rowsToObjects(json.values || []),
    };
  }

  // Mode 2: Server-side GViz CSV fetch (keeps passwords off the browser while testing;
  // switch sheet to Restricted + Service Account or APPS_SCRIPT_URL for production)
  const csvUrl = `https://docs.google.com/spreadsheets/d/${sheetId}/gviz/tq?tqx=out:csv&sheet=${encodeURIComponent(
    sheetName
  )}`;
  const res = await fetch(csvUrl, { cache: 'no-store' });
  if (!res.ok) {
    throw new Error(`Google Sheet fetch returned ${res.status}`);
  }
  const text = await res.text();
  if (text.trim().startsWith('<!DOCTYPE') || text.trim().startsWith('<html')) {
    throw new Error(
      'Google Sheet is private. Configure APPS_SCRIPT_URL or Google Service Account env vars.'
    );
  }
  return {
    source: 'sheets-csv',
    users: rowsToObjects(parseCsv(text)),
  };
}

export async function callAppsScript(action, payload = {}) {
  const url = getAppsScriptUrl();
  if (!url) return null;

  const body = {
    action,
    ...payload,
  };
  if (process.env.APPS_SCRIPT_SHARED_SECRET) {
    body.apiSecret = process.env.APPS_SCRIPT_SHARED_SECRET;
  }

  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    redirect: 'follow',
  });

  if (!res.ok) {
    throw new Error(`Apps Script returned ${res.status}`);
  }
  return res.json();
}

export function checkAdminEnvFallback(identifier, password) {
  const adminEmail = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  const adminPass = process.env.ADMIN_PASSWORD || '';
  if (!adminEmail || !adminPass) return null;

  const idNorm = String(identifier || '').trim().toLowerCase();
  if (safeEqual(idNorm, adminEmail) && verifyPassword(password, adminPass)) {
    return sanitizeUser({
      userId: 'ADMIN-001',
      name: process.env.ADMIN_NAME || 'FlowSpace Admin',
      email: process.env.ADMIN_EMAIL,
      role: process.env.ADMIN_ROLE || 'Admin',
      avatar: '',
      telegramChatId: '',
    });
  }
  return null;
}

// Simple best-effort rate limiter per IP (5 failed attempts / 60s window)
const attempts = new Map();
const MAX_ATTEMPTS = 8;
const WINDOW_MS = 60 * 1000;

export function getClientIp(req) {
  const forwarded = req.headers?.['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.length) {
    return forwarded.split(',')[0].trim();
  }
  return req.socket?.remoteAddress || 'unknown';
}

export function isRateLimited(key) {
  const now = Date.now();
  const entry = attempts.get(key);
  if (!entry || now > entry.resetAt) return false;
  return entry.count >= MAX_ATTEMPTS;
}

export function recordFailedAttempt(key) {
  const now = Date.now();
  const entry = attempts.get(key);
  if (!entry || now > entry.resetAt) {
    attempts.set(key, { count: 1, resetAt: now + WINDOW_MS });
  } else {
    entry.count += 1;
  }
}

export function clearFailedAttempts(key) {
  attempts.delete(key);
}
