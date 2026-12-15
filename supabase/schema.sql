-- RAINY MOVIE database schema
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  created_at timestamptz not null default now()
);

create table if not exists public.watchlist (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  imdb_id text not null,
  title text not null,
  poster_url text,
  created_at timestamptz not null default now(),
  unique(user_id, imdb_id)
);

create table if not exists public.watch_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  imdb_id text not null,
  position_seconds integer not null default 0 check (position_seconds >= 0),
  duration_seconds integer check (duration_seconds is null or duration_seconds >= 0),
  updated_at timestamptz not null default now(),
  unique(user_id, imdb_id)
);

create table if not exists public.authorized_video_sources (
  id uuid primary key default gen_random_uuid(),
  imdb_id text not null,
  provider_name text not null,
  embed_url text not null,
  language_code text not null default 'mn',
  is_active boolean not null default true,
  rights_reference text,
  created_at timestamptz not null default now(),
  check (embed_url like 'https://%')
);

alter table public.profiles enable row level security;
alter table public.watchlist enable row level security;
alter table public.watch_progress enable row level security;
alter table public.authorized_video_sources enable row level security;

create policy "profiles are self-readable" on public.profiles for select using (auth.uid() = id);
create policy "profiles are self-updatable" on public.profiles for update using (auth.uid() = id);
create policy "watchlist owner access" on public.watchlist for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "watch progress owner access" on public.watch_progress for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "active video sources are public-readable" on public.authorized_video_sources for select using (is_active);
