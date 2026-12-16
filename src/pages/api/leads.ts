import type { APIRoute } from 'astro';
import { parseLead, hashIp, rateLimited, seenBefore, verifyTurnstile, storeLead } from '../../lib/leads';

export const prerender = false;

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });

export const POST: APIRoute = async ({ request, clientAddress }) => {
  if (!(request.headers.get('content-type') || '').includes('application/json')) return json(415, { ok: false });
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0].trim() || clientAddress || 'unknown';
  if (rateLimited(ip)) return json(429, { ok: false, error: 'rate_limited' });

  let raw: any;
  try { raw = await request.json(); } catch { return json(400, { ok: false }); }

  // Anti-spam: honeypot preenchido ou envio rápido demais → finge sucesso e descarta.
  if (raw?.website || (typeof raw?.elapsed_ms === 'number' && raw.elapsed_ms < 3000)) return json(200, { ok: true });

  if (!(await verifyTurnstile(String(raw?.turnstile || ''), ip))) return json(400, { ok: false, error: 'captcha' });

  const { lead, fields } = parseLead(raw);
  if (!lead) return json(422, { ok: false, fields });

  // Idempotência: reenvio da mesma chave (duplo clique, retry) não gera segundo lead.
  if (seenBefore(lead.idempotency_key)) return json(200, { ok: true, duplicate: true });

  try {
    await storeLead({
      ...lead,
      ip_hash: hashIp(ip, process.env.IP_HASH_SALT || 'dev-salt'),
      user_agent: (request.headers.get('user-agent') || '').slice(0, 250),
      created_at: new Date().toISOString(),
    });
  } catch (e) {
    console.error('lead_store_failed', (e as Error).message); // sem dados pessoais no log
    return json(502, { ok: false, error: 'delivery_failed' });
  }
  return json(200, { ok: true });
};

export const ALL: APIRoute = () => json(405, { ok: false });
