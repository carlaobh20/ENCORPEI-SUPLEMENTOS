-- =============================================================================
-- ENCORPEI Suplementos — Schema Inicial + RLS + Seed do Catálogo
-- Projeto alvo: https://gypspwqzimanckmszncn.supabase.co
-- =============================================================================

-- 1. Catálogo de Produtos (leitura pública apenas para itens ativos)
create table if not exists public.products (
  id text primary key,
  name text not null,
  short_name text not null,
  meta text,
  description text not null,
  price numeric(10, 2) not null check (price >= 0),
  subscription_price numeric(10, 2) check (subscription_price is null or subscription_price >= 0),
  compare_at_price numeric(10, 2) check (compare_at_price is null or compare_at_price >= 0),
  is_bundle boolean not null default false,
  free_shipping boolean not null default false,
  image_path text not null,
  sort_order smallint not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- 2. Leads B2B (Lojas, Academias, Farmácias & Clínicas)
create table if not exists public.b2b_leads (
  id bigint generated always as identity primary key,
  name text not null check (length(trim(name)) > 0),
  company_cnpj text not null check (length(trim(company_cnpj)) > 0),
  city text not null check (length(trim(city)) > 0),
  whatsapp text not null check (length(trim(whatsapp)) >= 8),
  segment text not null default 'loja_suplementos' check (
    segment in ('loja_suplementos', 'academia', 'farmacia', 'clinica')
  ),
  source text not null default 'landing_page',
  created_at timestamptz not null default now()
);

-- 3. Lista de Interesse / Acesso do App Encorpei
create table if not exists public.app_waitlist (
  id bigint generated always as identity primary key,
  name text not null check (length(trim(name)) > 0),
  email text not null check (position('@' in email) > 1),
  whatsapp text,
  source text not null default 'landing_page',
  created_at timestamptz not null default now()
);

-- 4. Rascunhos de Pedido vindos do Carrinho da Landing
create table if not exists public.order_drafts (
  id bigint generated always as identity primary key,
  items_json jsonb not null check (
    jsonb_typeof(items_json) = 'array' and jsonb_array_length(items_json) > 0
  ),
  subtotal numeric(10, 2) not null check (subtotal >= 0),
  discount_total numeric(10, 2) not null default 0 check (discount_total >= 0),
  free_shipping boolean not null default false,
  status text not null default 'draft' check (
    status in ('draft', 'pending_payment', 'paid', 'cancelled')
  ),
  source text not null default 'landing_page',
  created_at timestamptz not null default now()
);

-- Índices
create index if not exists products_active_sort_idx
  on public.products (sort_order)
  where is_active = true;

create index if not exists b2b_leads_created_at_idx
  on public.b2b_leads (created_at desc);

create index if not exists app_waitlist_created_at_idx
  on public.app_waitlist (created_at desc);

create index if not exists order_drafts_created_at_idx
  on public.order_drafts (created_at desc);

-- =============================================================================
-- Row-Level Security (RLS) & Permissões Mínimas
-- =============================================================================
alter table public.products enable row level security;
alter table public.b2b_leads enable row level security;
alter table public.app_waitlist enable row level security;
alter table public.order_drafts enable row level security;

grant usage on schema public to anon, authenticated;

revoke all on public.products, public.b2b_leads, public.app_waitlist, public.order_drafts
  from anon, authenticated;

grant select on public.products to anon, authenticated;

grant insert on public.b2b_leads, public.app_waitlist, public.order_drafts
  to anon, authenticated;

grant usage on sequence
  public.b2b_leads_id_seq,
  public.app_waitlist_id_seq,
  public.order_drafts_id_seq
  to anon, authenticated;

-- Políticas (somente TO anon, authenticated — nunca auth.role())
drop policy if exists products_public_select on public.products;
create policy products_public_select
  on public.products
  for select
  to anon, authenticated
  using (is_active = true);

-- Leads e rascunhos: apenas INSERT público (sem SELECT/UPDATE/DELETE para evitar vazamento de PII)
drop policy if exists b2b_leads_public_insert on public.b2b_leads;
create policy b2b_leads_public_insert
  on public.b2b_leads
  for insert
  to anon, authenticated
  with check (
    length(trim(name)) > 0
    and length(trim(company_cnpj)) > 0
    and length(trim(city)) > 0
    and length(trim(whatsapp)) >= 8
  );

drop policy if exists app_waitlist_public_insert on public.app_waitlist;
create policy app_waitlist_public_insert
  on public.app_waitlist
  for insert
  to anon, authenticated
  with check (
    length(trim(name)) > 0
    and position('@' in email) > 1
  );

drop policy if exists order_drafts_public_insert on public.order_drafts;
create policy order_drafts_public_insert
  on public.order_drafts
  for insert
  to anon, authenticated
  with check (
    subtotal >= 0
    and discount_total >= 0
    and jsonb_typeof(items_json) = 'array'
    and jsonb_array_length(items_json) > 0
  );

-- =============================================================================
-- Seed Idempotente do Catálogo (espelho de js/data.js)
-- =============================================================================
insert into public.products (
  id,
  name,
  short_name,
  meta,
  description,
  price,
  subscription_price,
  compare_at_price,
  is_bundle,
  free_shipping,
  image_path,
  sort_order,
  is_active
)
values
  (
    'creatina-pura',
    'Creatina Pura (300g)',
    'Creatina Pura',
    '300g • 100 doses • Pureza clínica',
    '100% Monohidratada. Força, volume e explosão muscular.',
    139.90,
    118.90,
    null,
    false,
    false,
    'assets/images/creatina-pura.jpg',
    1,
    true
  ),
  (
    'whey-protein',
    'Whey Protein (900g)',
    'Whey Protein',
    '900g • 24g de proteína por dose',
    'Concentrado & Isolado. Recuperação e construção estrutural.',
    219.90,
    186.90,
    null,
    false,
    false,
    'assets/images/whey-protein.jpg',
    2,
    true
  ),
  (
    'hipercalorico-limpo',
    'Hipercalórico Limpo (3kg)',
    'Hipercalórico Limpo',
    '3kg • Carboidratos complexos • Alto aporte',
    'Superávit calórico inteligente, sem excesso de açúcar.',
    249.90,
    212.40,
    null,
    false,
    false,
    'assets/images/hipercalorico-limpo.jpg',
    3,
    true
  ),
  (
    'pre-treino',
    'Pré-Treino (250g)',
    'Pré-Treino',
    '250g • Foco limpo • Alta performance',
    'Energia limpa, foco e vasodilatação do início ao fim.',
    159.90,
    135.90,
    null,
    false,
    false,
    'assets/images/pre-treino.jpg',
    4,
    true
  ),
  (
    'protocolo-30-dias',
    'Protocolo Encorpei 30 Dias',
    'Protocolo 30 Dias',
    'Caixa Colecionadora Black & Gold (4 Pilares + Guia)',
    'Todos os quatro suplementos essenciais reunidos na caixa colecionadora Black & Gold com guia estruturado para os seus primeiros 30 dias.',
    619.90,
    null,
    769.60,
    true,
    true,
    'assets/images/protocolo-box.jpg',
    5,
    true
  )
on conflict (id) do update set
  name = excluded.name,
  short_name = excluded.short_name,
  meta = excluded.meta,
  description = excluded.description,
  price = excluded.price,
  subscription_price = excluded.subscription_price,
  compare_at_price = excluded.compare_at_price,
  is_bundle = excluded.is_bundle,
  free_shipping = excluded.free_shipping,
  image_path = excluded.image_path,
  sort_order = excluded.sort_order,
  is_active = excluded.is_active;
