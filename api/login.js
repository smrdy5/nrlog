import {
  callAppsScript,
  checkAdminEnvFallback,
  clearFailedAttempts,
  createSessionToken,
  fetchUsersFromSheet,
  getAppsScriptUrl,
  getClientIp,
  isRateLimited,
  isRowActive,
  parseRequestBody,
  recordFailedAttempt,
  sanitizeUser,
  setSecurityHeaders,
  verifyPassword,
} from './_auth.js';

export default async function handler(req, res) {
  setSecurityHeaders(res);

  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }
  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }

  const clientKey = getClientIp(req);
  if (isRateLimited(clientKey)) {
    return res.status(429).json({
      ok: false,
      error: 'Too many sign-in attempts. Please wait a minute and try again.',
    });
  }

  const body = parseRequestBody(req);
  const identifier = String(body.username || body.identifier || body.email || '').trim();
  const password = String(body.password || '');

  if (!identifier || !password) {
    return res.status(400).json({
      ok: false,
      error: 'Please enter both username and password.',
    });
  }

  try {
    // Option A: Delegate authentication to your FlowSpace Google Apps Script Web App (CacheService)
    if (getAppsScriptUrl()) {
      const gasResult = await callAppsScript('login', { identifier, password });
      if (!gasResult?.ok) {
        recordFailedAttempt(clientKey);
        return res.status(401).json({
          ok: false,
          error: gasResult?.error || 'Invalid credentials or inactive account.',
        });
      }
      clearFailedAttempts(clientKey);
      return res.status(200).json({
        ok: true,
        source: 'apps-script',
        token: gasResult.token,
        expiresAt: gasResult.expiresAt,
        user: sanitizeUser(gasResult.user || {}),
      });
    }

    // Option B: Check optional env-configured default admin first
    const envAdmin = checkAdminEnvFallback(identifier, password);
    if (envAdmin) {
      clearFailedAttempts(clientKey);
      const { token, expiresAt } = createSessionToken(envAdmin);
      return res.status(200).json({
        ok: true,
        source: 'env-admin',
        token,
        expiresAt,
        user: envAdmin,
      });
    }

    // Option C: Verify against the USERS tab in Google Sheets (server-side only)
    const { source, users } = await fetchUsersFromSheet();
    const lookup = identifier.toLowerCase();

    const matchedRow = users.find((row) => {
      const rowUsername = String(row.Username || row.username || '').trim().toLowerCase();
      const rowEmail = String(row.Email || row.email || '').trim().toLowerCase();
      const rowId = String(row.UserID || row.userId || '').trim().toLowerCase();
      const rowName = String(row.Name || row.name || '').trim().toLowerCase();
      return (
        (rowUsername && rowUsername === lookup) ||
        (rowEmail && rowEmail === lookup) ||
        (rowId && rowId === lookup) ||
        (rowName && rowName === lookup)
      );
    });

    if (!matchedRow || !isRowActive(matchedRow)) {
      recordFailedAttempt(clientKey);
      return res.status(401).json({
        ok: false,
        error: 'Invalid username or password.',
      });
    }

    const storedPassword = matchedRow.Password ?? matchedRow.password ?? '';
    if (!verifyPassword(password, storedPassword)) {
      recordFailedAttempt(clientKey);
      return res.status(401).json({
        ok: false,
        error: 'Invalid username or password.',
      });
    }

    clearFailedAttempts(clientKey);
    const safeUser = sanitizeUser(matchedRow);
    const { token, expiresAt } = createSessionToken(safeUser);

    return res.status(200).json({
      ok: true,
      source,
      token,
      expiresAt,
      user: safeUser,
    });
  } catch (err) {
    console.error('[FlowSpace Login] Error:', err);
    return res.status(500).json({
      ok: false,
      error:
        'Unable to verify credentials right now. Check your Google Sheet / Apps Script connection settings.',
    });
  }
}
