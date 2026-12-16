import { createHash } from 'node:crypto';
import { appendFile, mkdir } from 'node:fs/promises';
import path from 'node:path';

export type Lead = {
  nome: string; telefone: string; email: string; cidade: string; uf: string;
  veiculo: string | null; interesse: string; mensagem: string;
  consent_privacy: boolean; consent_marketing: boolean; consent_version: string;
  utm: Record<string, string>; page: string; referrer: string;
  idempotency_key: string;
};

const UFS = new Set('AC AL AP AM BA CE DF ES GO MA MT MS MG PA PB PR PE PI RJ RN RS RO RR SC SP SE TO'.split(' '));
const INTERESTS = new Set(['novo_associado', 'conhecer', 'informacoes', 'falar_lider', 'corretor']);
const VEHICLES = new Set(['carro', 'moto', 'caminhão', 'outro']);

const str = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

/** Valida e normaliza. Retorna { lead } ou { fields } com erros por campo. */
export function parseLead(raw: any): { lead?: Lead; fields?: Record<string, string> } {
  const f: Record<string, string> = {};
  const nome = str(raw?.nome, 120);
  if (nome.length < 3 || nome.split(/\s+/).length < 2) f.nome = 'Informe o nome completo.';
  const digits = str(raw?.telefone, 30).replace(/\D/g, '').replace(/^55(?=\d{10,11}$)/, '');
  if (!(digits.length === 10 || (digits.length === 11 && digits[2] === '9'))) f.telefone = 'Telefone inválido.';
  const email = str(raw?.email, 160).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) f.email = 'E-mail inválido.';
  const cidade = str(raw?.cidade, 80);
  if (cidade.length < 2) f.cidade = 'Informe a cidade.';
  const uf = str(raw?.uf, 2).toUpperCase();
  if (!UFS.has(uf)) f.uf = 'UF inválida.';
  const interesse = str(raw?.interesse, 30);
  if (!INTERESTS.has(interesse)) f.interesse = 'Escolha um interesse.';
  const veic = str(raw?.veiculo, 20).toLowerCase();
  if (raw?.consent_privacy !== true) f.consent_privacy = 'Consentimento obrigatório.';
  const idem = str(raw?.idempotency_key, 64);
  if (!/^[A-Za-z0-9-]{16,64}$/.test(idem)) f.idempotency_key = 'Chave inválida.';
  if (Object.keys(f).length) return { fields: f };

  const utm: Record<string, string> = {};
  if (raw?.utm && typeof raw.utm === 'object') for (const [k, v] of Object.entries(raw.utm).slice(0, 10)) utm[k.slice(0, 30)] = str(v, 120);
  return {
    lead: {
      nome, telefone: digits, email, cidade, uf,
      veiculo: VEHICLES.has(veic) ? veic : null, interesse,
      mensagem: str(raw?.mensagem, 600),
      consent_privacy: true, consent_marketing: raw?.consent_marketing === true,
      consent_version: str(raw?.consent_version, 40),
      utm, page: str(raw?.page, 200), referrer: str(raw?.referrer, 200),
      idempotency_key: idem,
    },
  };
}

export const hashIp = (ip: string, salt: string) => createHash('sha256').update(`${salt}:${ip}`).digest('hex');

// --- Rate limit e idempotência em memória (por instância). Em produção com várias instâncias, use Redis/Upstash. ---
const hits = new Map<string, number[]>();
export function rateLimited(key: string, max = 5, windowMs = 10 * 60_000) {
  const now = Date.now();
  const arr = (hits.get(key) || []).filter((t) => now - t < windowMs);
  arr.push(now); hits.set(key, arr);
  if (hits.size > 5000) for (const [k, v] of hits) if (!v.some((t) => now - t < windowMs)) hits.delete(k);
  return arr.length > max;
}
const seen = new Map<string, number>();
export function seenBefore(key: string, ttl = 24 * 3600_000) {
  const now = Date.now();
  for (const [k, t] of seen) if (now - t > ttl) seen.delete(k);
  if (seen.has(key)) return true;
  seen.set(key, now); return false;
}

export async function verifyTurnstile(token: string, ip: string) {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) return true; // opcional
  if (!token) return false;
  const r = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ secret, response: token, remoteip: ip }),
  });
  return ((await r.json()) as { success?: boolean }).success === true;
}

type Stored = Lead & { ip_hash: string; user_agent: string; created_at: string };

/** Entrega o lead ao destino configurado em LEADS_PROVIDER. Lança erro se falhar. */
export async function storeLead(l: Stored) {
  const provider = (process.env.LEADS_PROVIDER || 'file').toLowerCase();
  if (provider === 'supabase') {
    const url = process.env.SUPABASE_URL, key = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!url || !key) throw new Error('Supabase não configurado');
    const r = await fetch(`${url}/rest/v1/leads?on_conflict=idempotency_key`, {
      method: 'POST',
      headers: { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json', Prefer: 'resolution=ignore-duplicates,return=minimal' },
      body: JSON.stringify(l),
    });
    if (!r.ok) throw new Error(`Supabase ${r.status}`);
  } else if (provider === 'webhook') {
    const url = process.env.LEADS_WEBHOOK_URL;
    if (!url) throw new Error('Webhook não configurado');
    const r = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Idempotency-Key': l.idempotency_key, ...(process.env.LEADS_WEBHOOK_SECRET ? { Authorization: `Bearer ${process.env.LEADS_WEBHOOK_SECRET}` } : {}) },
      body: JSON.stringify(l),
    });
    if (!r.ok) throw new Error(`Webhook ${r.status}`);
  } else {
    // Apenas para desenvolvimento/testes: grava em data/leads.jsonl
    const dir = path.join(process.cwd(), 'data');
    await mkdir(dir, { recursive: true });
    await appendFile(path.join(dir, 'leads.jsonl'), JSON.stringify(l) + '\n');
  }
}
