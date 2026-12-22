import {
  callAppsScript,
  extractBearerToken,
  getAppsScriptUrl,
  getSheetId,
  getUsersSheetName,
  setSecurityHeaders,
  verifySessionToken,
} from './_auth.js';

const DEFAULT_REDIRECT_URL =
  'https://script.google.com/macros/s/AKfycbyhJFAxlnguAYNmKE6s74ZOk-dg6g1kR8hCN_wdTtZA_KH-jePSQxBOU269v22KGOIs/exec';

export default async function handler(req, res) {
  setSecurityHeaders(res);

  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }
  if (req.method !== 'GET' && req.method !== 'POST') {
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }

  const token = extractBearerToken(req);
  if (!token) {
    return res.status(401).json({
      ok: false,
      error: 'Authentication required. No session token provided.',
    });
  }

  try {
    // If Apps Script bridge is configured, verify token against CacheService and return real FlowSpace data
    if (getAppsScriptUrl()) {
      const gasResult = await callAppsScript('bootstrap', { token });
      if (!gasResult?.ok) {
        return res.status(401).json({
          ok: false,
          error: gasResult?.error || 'Session expired or invalid.',
        });
      }
      return res.status(200).json({
        ok: true,
        source: 'apps-script',
        ...gasResult,
      });
    }

    // Verify signed 6-hour token
    const payload = verifySessionToken(token);
    if (!payload) {
      return res.status(401).json({
        ok: false,
        error: 'Session expired or invalid. Please sign in again.',
      });
    }

    const sheetId = getSheetId();
    const redirectUrl = (
      process.env.APP_REDIRECT_URL ||
      process.env.REDIRECT_URL ||
      DEFAULT_REDIRECT_URL
    )
      .trim()
      .replace(/^["']|["']$/g, '');

    return res.status(200).json({
      ok: true,
      source: 'vercel-gate',
      redirectUrl,
      user: payload.user,
      session: {
        issuedAt: payload.iat,
        expiresAt: payload.exp,
        ttlHours: 6,
      },
      workspace: {
        name: 'FlowSpace',
        sheetTab: getUsersSheetName(),
        sheetIdMasked: `${sheetId.slice(0, 6)}...${sheetId.slice(-5)}`,
        gateStatus: 'authenticated',
        message:
          'Session verified. Click Open FlowSpace below to launch your workspace.',
      },
    });
  } catch (err) {
    console.error('[FlowSpace Bootstrap] Error:', err);
    return res.status(500).json({
      ok: false,
      error: 'Unable to load workspace bootstrap data.',
    });
  }
}
