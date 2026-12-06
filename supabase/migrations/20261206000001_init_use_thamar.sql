-- USE THAMAR — Initial Migration (Schema + RLS + Storage + 14 Initial Products)

create extension if not exists pgcrypto;

-- 1. Products table
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  category text not null check (
    category in ('Maquiagem', 'Skincare', 'Corpo & Banho', 'Acessórios')
  ),
  description text not null default '',
  price numeric(10, 2) not null default 10.00 check (price > 0),
  images text[] not null default '{}',
  active boolean not null default true,
  sold_out boolean not null default false,
  low_stock boolean not null default false,
  featured_order integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists products_public_listing_idx
  on public.products (active, featured_order asc, created_at desc);

-- 2. Enable Row Level Security
alter table public.products enable row level security;

-- 3. Products RLS policies
drop policy if exists "Public can view active products" on public.products;
create policy "Public can view active products"
  on public.products
  for select
  to anon, authenticated
  using (active = true);

drop policy if exists "Admins can view all products" on public.products;
create policy "Admins can view all products"
  on public.products
  for select
  to authenticated
  using (true);

drop policy if exists "Admins can insert products" on public.products;
create policy "Admins can insert products"
  on public.products
  for insert
  to authenticated
  with check (true);

drop policy if exists "Admins can update products" on public.products;
create policy "Admins can update products"
  on public.products
  for update
  to authenticated
  using (true)
  with check (true);

drop policy if exists "Admins can delete products" on public.products;
create policy "Admins can delete products"
  on public.products
  for delete
  to authenticated
  using (true);

-- 4. Public Storage Bucket
insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do update set public = true;

-- 5. Storage RLS policies
drop policy if exists "Public can read product images" on storage.objects;
create policy "Public can read product images"
  on storage.objects
  for select
  to anon, authenticated
  using (bucket_id = 'product-images');

drop policy if exists "Admins can upload product images" on storage.objects;
create policy "Admins can upload product images"
  on storage.objects
  for insert
  to authenticated
  with check (bucket_id = 'product-images');

drop policy if exists "Admins can update product images" on storage.objects;
create policy "Admins can update product images"
  on storage.objects
  for update
  to authenticated
  using (bucket_id = 'product-images')
  with check (bucket_id = 'product-images');

drop policy if exists "Admins can delete product images" on storage.objects;
create policy "Admins can delete product images"
  on storage.objects
  for delete
  to authenticated
  using (bucket_id = 'product-images');

-- 6. Initial 14 catalog products (safe idempotent seed)
insert into public.products (
  slug,
  name,
  category,
  description,
  price,
  images,
  active,
  sold_out,
  low_stock,
  featured_order,
  created_at
)
values
  (
    'batom-ruby-rose-obsidian',
    'Batom Ruby Rose Obsidian Cream Satin',
    'Maquiagem',
    'Batom da linha Obsidian com acabamento Cream Satin. Embalagem compacta e elegante para levar na bolsa e dar destaque aos lábios na sua maquiagem do dia a dia.',
    10.00,
    array['/produtos/batom-ruby-rose-obsidian-2.webp'],
    true,
    false,
    false,
    1,
    '2026-01-14T12:00:00Z'
  ),
  (
    'corretivo-liquido-ruby-rose',
    'Corretivo Líquido Ruby Rose Silk Skin',
    'Maquiagem',
    'Corretivo líquido Ruby Rose Silk Skin Soft Beauty (3,4 ml) em embalagem prática com aplicador. Ideal para compor a preparação de pele de forma leve e rápida.',
    10.00,
    array['/produtos/corretivo-liquido-ruby-rose.webp'],
    true,
    false,
    false,
    2,
    '2026-01-13T12:00:00Z'
  ),
  (
    'iluminador-compacto-dopamine',
    'Iluminador Compacto Ruby Rose Dopamine Coração',
    'Maquiagem',
    'Iluminador compacto Heart Radiance da linha Dopamine em estojo apaixonante em formato de coração. Perfeito para realçar os pontos altos do rosto com um toque luminoso.',
    10.00,
    array['/produtos/iluminador-compacto-dopamine-1.webp'],
    true,
    false,
    false,
    3,
    '2026-01-12T12:00:00Z'
  ),
  (
    'pincel-kabuki-rosa',
    'Pincel Kabuki Rosa com Estojo',
    'Maquiagem',
    'Pincel kabuki de cerdas rosas macias e densas com base anatômica e estojo protetor translúcido. Ótimo para aplicar e espalhar produtos faciais, mantendo as cerdas sempre protegidas na nécessaire.',
    10.00,
    array['/produtos/pincel-kabuki-rosa.webp'],
    true,
    false,
    false,
    4,
    '2026-01-11T12:00:00Z'
  ),
  (
    'kit-esponjas-maquiagem',
    'Kit 3 Esponjas de Maquiagem Mey Brasil',
    'Maquiagem',
    'Conjunto com 3 esponjas em estojo transparente: esponja de coelhinho rosa, puff redondo com fita de laço e mini puff estampado. Prático para aplicar e dar acabamento à maquiagem.',
    10.00,
    array['/produtos/kit-esponjas-maquiagem-2.webp'],
    true,
    false,
    false,
    5,
    '2026-01-10T12:00:00Z'
  ),
  (
    'bruma-glow-ouro-poran',
    'Bruma Glow Ouro Star Porán',
    'Skincare',
    'Bruma Glow Ouro Star da Porán (120 ml) com brilho dourado, Aloe Vera e Hamamélis. Desenvolvida para iluminar e fixar a maquiagem com frescor.',
    10.00,
    array['/produtos/bruma-glow-ouro-poran.webp'],
    true,
    false,
    false,
    6,
    '2026-01-09T12:00:00Z'
  ),
  (
    'sabonete-facial-uva',
    'Sabonete Facial Sweet Fruits Uva',
    'Skincare',
    'Sabonete facial Bella Bem Me Quero Sweet Fruits Uva em bisnaga de 100 ml. Pensado para uma limpeza delicada na rotina diária de cuidados com o rosto.',
    10.00,
    array['/produtos/sabonete-facial-uva-1.webp'],
    true,
    false,
    false,
    7,
    '2026-01-08T12:00:00Z'
  ),
  (
    'sabonete-pessego-poran',
    'Sabonete Pêssego Porán Corpo e Rosto',
    'Skincare',
    'Sabonete desodorante Porán Bem Me Quero Frutas Pêssego com Manteiga de Karité (145 g) para corpo e rosto. Deixa a pele com um toque macio e aveludado.',
    10.00,
    array['/produtos/sabonete-pessego-poran.webp'],
    true,
    false,
    false,
    8,
    '2026-01-07T12:00:00Z'
  ),
  (
    'esfoliante-morango',
    'Esfoliante Morango Isa Beauty 200ml',
    'Skincare',
    'Esfoliante de Morango Isa Beauty para corpo e rosto em pote de 200 ml. Textura cremosa com grânulos delicados para deixar a rotina de cuidados ainda mais agradável.',
    10.00,
    array['/produtos/esfoliante-morango-2.webp'],
    true,
    false,
    false,
    9,
    '2026-01-06T12:00:00Z'
  ),
  (
    'kit-esfoliante-e-escova-facial',
    'Kit Esfoliante Morango + Escova Facial',
    'Skincare',
    'Dupla prática de cuidados com Esfoliante Morango Isa Beauty (200 ml, corpo e rosto) e escova facial rosa em formato de sereia para acompanhar sua rotina de skincare.',
    10.00,
    array['/produtos/kit-esfoliante-e-escova-facial.webp'],
    true,
    false,
    false,
    10,
    '2026-01-05T12:00:00Z'
  ),
  (
    'body-splash-la-vie',
    'Body Splash La Vie Forever You',
    'Corpo & Banho',
    'Body Splash La Vie For Woman da Forever You em frasco spray de 100 ml com acabamento rosa e dourado. Ideal para perfumar o corpo após o banho ou ao longo do dia.',
    10.00,
    array['/produtos/body-splash-la-vie.webp'],
    true,
    false,
    false,
    11,
    '2026-01-04T12:00:00Z'
  ),
  (
    'faixa-de-cabelo-laco',
    'Faixa de Cabelo com Laço Peluciada',
    'Acessórios',
    'Faixa elástica em pelúcia macia com fundo creme, estampa delicada em marrom e rosa e detalhe de laço frontal. Perfeita para manter os fios afastados durante o skincare e a maquiagem.',
    10.00,
    array['/produtos/faixa-de-cabelo-laco-2.webp'],
    true,
    false,
    false,
    12,
    '2026-01-03T12:00:00Z'
  ),
  (
    'piranha-de-cabelo-pelucia',
    'Piranha de Cabelo Pelúcia Marrom',
    'Acessórios',
    'Presilha tipo piranha revestida em pelúcia macia em tom marrom aconchegante. Une praticidade e estilo para prender os cabelos no dia a dia.',
    10.00,
    array['/produtos/piranha-de-cabelo-pelucia-1.webp'],
    true,
    false,
    false,
    13,
    '2026-01-02T12:00:00Z'
  ),
  (
    'kit-piranhas-flor-e-xuxinha',
    'Kit 2 Piranhas Flor + Xuxinha Scrunchie',
    'Acessórios',
    'Cartela combinada com 2 piranhas em formato de flor em degradê verde e creme e 1 xuxinha scrunchie verde-menta. Um detalhe leve e charmoso para variar seus penteados.',
    10.00,
    array['/produtos/kit-piranhas-flor-e-xuxinha-1.webp'],
    true,
    false,
    false,
    14,
    '2026-01-01T12:00:00Z'
  )
on conflict (slug) do nothing;
