-- USE THAMAR — Supabase Schema, Storage Bucket & RLS Policies
-- Execute this file in Supabase SQL Editor (or via `supabase db push`).

create extension if not exists pgcrypto;

-- 1. Products table (with editable price defaulting to 10.00)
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

-- Safe migrations if table already existed
alter table public.products
  add column if not exists low_stock boolean not null default false;

alter table public.products
  add column if not exists price numeric(10, 2) not null default 10.00;

create index if not exists products_public_listing_idx
  on public.products (active, featured_order asc, created_at desc);

-- 2. Enable Row Level Security
alter table public.products enable row level security;

-- 3. Products RLS policies
-- Public (storefront) can read active products only
drop policy if exists "Public can view active products" on public.products;
create policy "Public can view active products"
  on public.products
  for select
  to anon, authenticated
  using (active = true);

-- Authenticated admin users can view all products (including hidden)
drop policy if exists "Admins can view all products" on public.products;
create policy "Admins can view all products"
  on public.products
  for select
  to authenticated
  using (true);

-- Authenticated admin users can insert, update, and delete products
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

-- 4. Public Storage Bucket for product images
insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do update set public = true;

-- 5. Storage RLS policies for product-images bucket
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
