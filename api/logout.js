import {
  callAppsScript,
  extractBearerToken,
  getAppsScriptUrl,
  setSecurityHeaders,
} from './_auth.js';

export default async function handler(req, res) {
  setSecurityHeaders(res);

  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }
  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }

  try {
    const token = extractBearerToken(req);
    if (token && getAppsScriptUrl()) {
      await callAppsScript('logout', { token }).catch(() => {});
    }
    return res.status(200).json({ ok: true });
  } catch {
    return res.status(200).json({ ok: true });
  }
}
