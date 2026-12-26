# ENCORPEI Suplementos — Landing Page Black & Gold

Landing page responsiva (estética *dark luxury / black label*) para a linha de suplementos **ENCORPEI**, pronta para deploy estático e integração direta com **Supabase**.

## Estrutura do Projeto

- `index.html` — Estrutura semântica com as 9 seções em português, logo vetorial dourado, carrinho lateral (drawer), modal B2B, modal do App Encorpei e navegação mobile.
- `css/styles.css` — Tokens de design (`#09090B`, `#121215`, `#16161A`, `#C9A24B` / `#E5C77A`), tipografia `Montserrat` + `Inter`, textura de pedra ardósia e layout mobile-first.
- `js/data.js` — Catálogo dos 4 pilares (`Creatina Pura 300g`, `Whey Protein 900g`, `Hipercalórico Limpo 3kg`, `Pré-Treino 250g`), oferta **Protocolo Encorpei 30 Dias** e FAQ.
- `js/app.js` — Carrinho lateral persistente em `localStorage`, toggle **Compra Avulsa vs. Assinatura (-15%)**, accordion do FAQ, modais e scroll reveal.
- `js/supabase-service.js` — Camada REST pronta para o projeto Supabase `https://gypspwqzimanckmszncn.supabase.co` (com fallback local automático enquanto a chave pública não é informada).
- `supabase/migrations/20261225221500_init_encorpei.sql` — Schema completo (`products`, `b2b_leads`, `app_waitlist`, `order_drafts`), índices, grants mínimos, políticas RLS e seed idempotente do catálogo.
- `assets/images/` — Foto principal do pack completo e fotos individuais de estúdio dos produtos.

## Preview Local

```bash
python3 -m http.server 8765
```

Acesse `http://127.0.0.1:8765/`.

## Configuração do Supabase

Projeto configurado: `https://gypspwqzimanckmszncn.supabase.co`

1. Abra o **SQL Editor** do projeto no painel do Supabase e execute o arquivo:
   `supabase/migrations/20261225221500_init_encorpei.sql`
   Isso cria as tabelas, habilita Row-Level Security (RLS), aplica `GRANT`s mínimos (leitura pública somente em `products` ativos e `INSERT` público sem leitura em `b2b_leads`, `app_waitlist` e `order_drafts`) e popula o catálogo.
2. Em **Project Settings → API Keys**, copie a **Publishable Key** (`sb_publishable_...`).
3. Cole a chave no campo `publishableKey` em `js/supabase-service.js` (ou exponha via `window.ENCORPEI_ENV = { SUPABASE_PUBLISHABLE_KEY: '...' }` antes do carregamento de `js/supabase-service.js`).

> **Importante:** nunca coloque a chave `service_role` ou `sb_secret_*` no código do frontend.

## Repositório Git

```bash
https://github.com/carlaobh20/ENCORPEI-SUPLEMENTOS.git
```
