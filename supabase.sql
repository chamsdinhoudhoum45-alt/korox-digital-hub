-- Run this entire script in Supabase: SQL Editor -> New query -> Run.
-- Public visitors can read published content. Only users listed in admin_users can manage it.

create extension if not exists pgcrypto;

create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.content_items (
  id uuid primary key default gen_random_uuid(),
  type text not null check (type in ('prompt','game','app')),
  title text not null,
  description text default '',
  image_url text,
  url text,
  prompt_text text,
  published boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.social_links (
  id uuid primary key default gen_random_uuid(),
  platform text not null,
  label text not null,
  url text not null,
  published boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

alter table public.admin_users enable row level security;
alter table public.content_items enable row level security;
alter table public.social_links enable row level security;

create or replace function public.is_korox_admin()
returns boolean language sql stable security definer
set search_path = public
as $$
  select exists (select 1 from public.admin_users where user_id = auth.uid());
$$;

drop policy if exists "Admins can read admin list" on public.admin_users;
create policy "Admins can read admin list" on public.admin_users
for select to authenticated using (public.is_korox_admin());

drop policy if exists "Public can read published content" on public.content_items;
create policy "Public can read published content" on public.content_items
for select to anon, authenticated using (published = true or public.is_korox_admin());

drop policy if exists "Admins manage content" on public.content_items;
create policy "Admins manage content" on public.content_items
for all to authenticated using (public.is_korox_admin()) with check (public.is_korox_admin());

drop policy if exists "Public can read published socials" on public.social_links;
create policy "Public can read published socials" on public.social_links
for select to anon, authenticated using (published = true or public.is_korox_admin());

drop policy if exists "Admins manage socials" on public.social_links;
create policy "Admins manage socials" on public.social_links
for all to authenticated using (public.is_korox_admin()) with check (public.is_korox_admin());

-- IMPORTANT: after creating your Auth user in Supabase, run this separately,
-- replacing the email with your own login email:
-- insert into public.admin_users (user_id)
-- select id from auth.users where email = 'YOUR_ADMIN_EMAIL';
