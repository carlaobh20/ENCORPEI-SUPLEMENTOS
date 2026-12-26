-- =============================================================================
-- ENCORPEI Suplementos — Pedidos E-commerce & Laudos por Lote
-- Projeto alvo: https://gypspwqzimanckmszncn.supabase.co
-- Execute após 20261225221500_init_encorpei.sql
-- =============================================================================

-- 1. Pedidos E-commerce (INSERT público apenas — sem SELECT para proteger PII/LGPD)
create table if not exists public.orders (
  id bigint generated always as identity primary key,
  order_code text not null unique check (length(trim(order_code)) >= 6),
  customer_name text not null check (length(trim(customer_name)) > 0),
  customer_email text not null check (position('@' in customer_email) > 1),
  customer_cpf text not null check (length(regexp_replace(customer_cpf, '\D', '', 'g')) = 11),
  customer_whatsapp text not null check (length(regexp_replace(customer_whatsapp, '\D', '', 'g')) >= 10),
  shipping_address jsonb not null check (jsonb_typeof(shipping_address) = 'object'),
  shipping_method text not null check (length(trim(shipping_method)) > 0),
  shipping_cost numeric(10, 2) not null check (shipping_cost >= 0),
  payment_method text not null check (payment_method in ('pix', 'credit_card')),
  installments smallint not null default 1 check (installments between 1 and 12),
  coupon_code text,
  coupon_discount numeric(10, 2) not null default 0 check (coupon_discount >= 0),
  pix_discount numeric(10, 2) not null default 0 check (pix_discount >= 0),
  items_json jsonb not null check (
    jsonb_typeof(items_json) = 'array' and jsonb_array_length(items_json) > 0
  ),
  subtotal numeric(10, 2) not null check (subtotal >= 0),
  total numeric(10, 2) not null check (total >= 0),
  status text not null default 'pending_payment' check (
    status in ('pending_payment', 'paid', 'preparing', 'shipped', 'delivered', 'cancelled')
  ),
  source text not null default 'landing_page',
  created_at timestamptz not null default now()
);

-- 2. Laudos Laboratoriais por Lote (leitura pública somente para lotes ativos)
create table if not exists public.batch_reports (
  batch_code text primary key,
  product_id text not null references public.products (id) on delete restrict,
  purity_result text not null,
  microbiology_status text not null default 'Aprovado',
  heavy_metals_status text not null default 'Conforme RDC',
  analyzed_at date not null,
  lab_name text not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- Índices
create index if not exists orders_created_at_idx
  on public.orders (created_at desc);

create index if not exists orders_status_idx
  on public.orders (status);

create index if not exists batch_reports_product_idx
  on public.batch_reports (product_id);

-- =============================================================================
-- Row-Level Security (RLS) & Permissões Mínimas
-- =============================================================================
alter table public.orders enable row level security;
alter table public.batch_reports enable row level security;

revoke all on public.orders, public.batch_reports from anon, authenticated;

-- Pedidos: apenas INSERT público (sem SELECT/UPDATE/DELETE para proteger CPF e endereço)
grant insert on public.orders to anon, authenticated;
grant usage on sequence public.orders_id_seq to anon, authenticated;

drop policy if exists orders_public_insert on public.orders;
create policy orders_public_insert
  on public.orders
  for insert
  to anon, authenticated
  with check (
    length(trim(order_code)) >= 6
    and length(trim(customer_name)) > 0
    and position('@' in customer_email) > 1
    and length(regexp_replace(customer_cpf, '\D', '', 'g')) = 11
    and subtotal >= 0
    and total >= 0
    and shipping_cost >= 0
    and coupon_discount >= 0
    and pix_discount >= 0
    and jsonb_typeof(items_json) = 'array'
    and jsonb_array_length(items_json) > 0
  );

-- Laudos: leitura pública para consulta de transparência
grant select on public.batch_reports to anon, authenticated;

drop policy if exists batch_reports_public_select on public.batch_reports;
create policy batch_reports_public_select
  on public.batch_reports
  for select
  to anon, authenticated
  using (is_active = true);

-- =============================================================================
-- Seed Idempotente de Laudos Ativos (espelho de js/data.js)
-- =============================================================================
insert into public.batch_reports (
  batch_code,
  product_id,
  purity_result,
  microbiology_status,
  heavy_metals_status,
  analyzed_at,
  lab_name,
  is_active
)
values
  (
    'ENC-2601-CR',
    'creatina-pura',
    '99,4% de pureza (monohidratada)',
    'Aprovado (ausência de patógenos)',
    'Conforme RDC ANVISA',
    '2026-01-12',
    'Laboratório Independente Certificado ISO/IEC 17025',
    true
  ),
  (
    'ENC-2601-WP',
    'whey-protein',
    '24,1g de proteína por dose (30g)',
    'Aprovado (ausência de patógenos)',
    'Conforme RDC ANVISA',
    '2026-01-14',
    'Laboratório Independente Certificado ISO/IEC 17025',
    true
  ),
  (
    'ENC-2601-PT',
    'pre-treino',
    'Concentração de ativos 100% conforme rótulo',
    'Aprovado (ausência de patógenos)',
    'Conforme RDC ANVISA',
    '2026-01-15',
    'Laboratório Independente Certificado ISO/IEC 17025',
    true
  ),
  (
    'ENC-2601-HL',
    'hipercalorico-limpo',
    'Balanço macro 99,2% conforme tabela',
    'Aprovado (ausência de patógenos)',
    'Conforme RDC ANVISA',
    '2026-01-16',
    'Laboratório Independente Certificado ISO/IEC 17025',
    true
  )
on conflict (batch_code) do update set
  product_id = excluded.product_id,
  purity_result = excluded.purity_result,
  microbiology_status = excluded.microbiology_status,
  heavy_metals_status = excluded.heavy_metals_status,
  analyzed_at = excluded.analyzed_at,
  lab_name = excluded.lab_name,
  is_active = excluded.is_active;
