-- Tabela de leads. Escrita apenas pelo servidor, com a service role key (nunca exposta no navegador).
create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  idempotency_key text not null unique,
  nome text not null,
  telefone text not null,
  email text not null,
  cidade text not null,
  uf char(2) not null,
  veiculo text,
  interesse text not null,
  mensagem text,
  consent_privacy boolean not null check (consent_privacy),
  consent_marketing boolean not null default false,
  consent_version text,
  utm jsonb not null default '{}'::jsonb,
  page text,
  referrer text,
  ip_hash text,
  user_agent text
);
-- RLS ligada e sem políticas públicas: anon/authenticated não leem nem escrevem.
alter table public.leads enable row level security;
