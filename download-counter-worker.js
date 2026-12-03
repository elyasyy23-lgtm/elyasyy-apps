/**
 * Download counter Worker (Cloudflare Worker).
 * Routes:
 *   GET /counts                 -> { apps: {..}, total, metric }
 *   GET /d/:app?to=<url>&tkn=   -> count start (deduped), 302 to allowed APK URL
 *   POST /complete/:app         -> optional completed-count beacon (deduped)
 * Storage: KV binding DOWNLOAD_COUNTS. No IP/device/personal data stored.
 */
const APPS = ['tavakkol', 'rakaatcounter', 'hesabyar', 'hayat'];
const ALLOWED_TARGET_ORIGIN = 'https://elyasyy23-lgtm.github.io';
const DEDUPE_TTL_SECONDS = 24 * 60 * 60;
const METRIC = 'download_starts';

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const cors = corsHeaders(request);
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    if (url.pathname === '/counts' && request.method === 'GET') return json(await readCounts(env), cors);
    const dMatch = url.pathname.match(/^\/d\/([a-z0-9-]+)$/);
    if (dMatch && request.method === 'GET') return handleDownloadStart(request, env, url, dMatch[1], cors);
    const cMatch = url.pathname.match(/^\/complete\/([a-z0-9-]+)$/);
    if (cMatch && request.method === 'POST') return handleComplete(request, env, cMatch[1], cors);
    return json({ error: 'not_found' }, cors, 404);
  }
};

function corsHeaders(request) {
  const origin = request.headers.get('Origin') || '*';
  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type,X-Download-Token',
    'Access-Control-Max-Age': '86400',
    'Cache-Control': 'no-store'
  };
}
function json(body, headers = {}, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', ...headers } });
}
async function readCounts(env) {
  const apps = {}; let total = 0;
  for (const app of APPS) {
    const starts = Number(await env.DOWNLOAD_COUNTS.get(`starts:${app}`)) || 0;
    const completed = Number(await env.DOWNLOAD_COUNTS.get(`completed:${app}`)) || 0;
    apps[app] = { starts, completed };
    total += starts;
  }
  return { apps, total, metric: METRIC, metric_label: 'Download starts', completed_label: 'Completed downloads', updated_at: new Date().toISOString() };
}
async function handleDownloadStart(request, env, url, app, cors) {
  if (!APPS.includes(app)) return json({ error: 'unknown_app' }, cors, 400);
  const to = url.searchParams.get('to') || '';
  let target;
  try { target = new URL(to, ALLOWED_TARGET_ORIGIN); } catch { return json({ error: 'bad_target' }, cors, 400); }
  if (target.origin !== ALLOWED_TARGET_ORIGIN) return json({ error: 'bad_target' }, cors, 400);
  if (!/\.apk$/i.test(target.pathname)) return json({ error: 'bad_target' }, cors, 400);
  const token = (url.searchParams.get('tkn') || request.headers.get('X-Download-Token') || '').slice(0, 120);
  await countOnce(env, `starts:${app}`, `seen:starts:${app}:${dayKey()}:${safeToken(token)}`, token);
  return Response.redirect(target.toString(), 302);
}
async function handleComplete(request, env, app, cors) {
  if (!APPS.includes(app)) return json({ error: 'unknown_app' }, cors, 400);
  let token = '';
  try { const body = await request.json(); token = String(body.token || '').slice(0, 120); } catch {}
  token = token || (request.headers.get('X-Download-Token') || '').slice(0, 120);
  const counted = await countOnce(env, `completed:${app}`, `seen:completed:${app}:${dayKey()}:${safeToken(token)}`, token);
  return json({ ok: true, app, counted }, cors);
}
function dayKey() { return new Date().toISOString().slice(0, 10); }
function safeToken(token) {
  let s = String(token || 'anon'); let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return (h >>> 0).toString(16);
}
async function countOnce(env, countKey, seenKey, token) {
  if (!token) return false;
  const seen = await env.DOWNLOAD_COUNTS.get(seenKey);
  if (seen) return false;
  const current = Number(await env.DOWNLOAD_COUNTS.get(countKey)) || 0;
  await env.DOWNLOAD_COUNTS.put(countKey, String(current + 1));
  await env.DOWNLOAD_COUNTS.put(seenKey, '1', { expirationTtl: DEDUPE_TTL_SECONDS });
  return true;
}
