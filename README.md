# Paulo Longo Jr. · Landing page Líder Regional APVS

Landing page de captação de associados feita em **Astro 5** (páginas estáticas, imagens otimizadas, CSS próprio, sem JS de framework). Só o endpoint `/api/leads` roda no servidor (adaptador Node).

## Rodar

```bash
npm install
cp .env.example .env   # ajuste as variáveis
npm run dev            # http://localhost:4321
npm run build && node dist/server/entry.mjs   # produção (HOST/PORT por variável de ambiente)
```

## Onde editar o conteúdo
- `src/config/site.ts`: nome, região, WhatsApp, números, dados legais e FAQ. Itens marcados `CONFIRMAR` precisam de validação.
- `src/components/*`: uma seção por arquivo (Hero, About, Benefits, Leader, Partners, HowItWorks, LeadForm, FAQ, FinalCTA, Footer).
- `src/styles/global.css`: cores e tipografia (variáveis no topo).

## SEO
Título e descrição únicos, canonical, Open Graph/Twitter com `public/og-image.jpg`, JSON-LD (WebSite, WebPage, Person, FAQPage), `sitemap-index.xml`, `robots.txt` dinâmico, HTML semântico com um único H1, imagens em WebP com dimensões, fontes self-hosted, `lang="pt-BR"`.

**Indexação desligada por padrão** (`noindex` + `Disallow: /`) enquanto houver dados a confirmar. Para publicar de verdade defina `PUBLIC_SITE_URL` e `PUBLIC_ALLOW_INDEXING=true` no build.

## Formulário e leads
Validação no navegador e no servidor, honeypot, tempo mínimo de preenchimento, rate limit por IP, Turnstile opcional, chave de idempotência, IP guardado só como hash, consentimento de privacidade obrigatório e de marketing separado e opcional (nunca pré-marcados), UTMs.
Destino via `LEADS_PROVIDER`: `supabase` (use `supabase/schema.sql`; chave de serviço só no servidor), `webhook` ou `file` (apenas desenvolvimento).
Rate limit e idempotência em memória valem por instância; com várias instâncias use Redis/Upstash.

## Analítica
`PUBLIC_GTM_ID` ou `PUBLIC_GA4_ID`. Eventos: `cta_click`, `whatsapp_click`, `instagram_click`, `form_start`, `form_error`, `generate_lead`, `form_submit_error`.

## Antes de publicar
Região, WhatsApp, cargo (Líder Regional x Regional Executivo), razão social, CNPJ e e-mail; confirmar números (desde 2008, +280 mil, +300 regionais) e regras (indenização em 90 dias, sem cota) no regulamento oficial; revisão jurídica das páginas de privacidade e termos; autorização da APVS para uso da marca; logotipo em maior resolução.

## Demonstração no GitHub Pages
A pasta `docs/` é o build estático publicado em https://scressoni.github.io/PauloJrApvs/ (Settings > Pages > Branch `main`, pasta `/docs`). Foi gerada com:
`PUBLIC_SITE_URL=https://scressoni.github.io PUBLIC_BASE=/PauloJrApvs npm run build && cp -r dist/client docs`
No Pages não existe servidor: o formulário só funciona com `PUBLIC_LEADS_ENDPOINT` apontando para uma API externa, ou na hospedagem Node (`/api/leads`).
