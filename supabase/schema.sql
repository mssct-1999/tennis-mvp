create extension if not exists "uuid-ossp";

create table if not exists public.players (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  username text not null unique,
  city text not null,
  nationality text not null,
  level text not null,
  elo integer not null default 1000,
  wins integer not null default 0,
  losses integer not null default 0,
  lat double precision,
  lng double precision,
  created_at date not null default current_date
);

create table if not exists public.matches (
  id uuid primary key default uuid_generate_v4(),
  player_a_id uuid not null references public.players(id) on delete cascade,
  player_b_id uuid not null references public.players(id) on delete cascade,
  winner_id uuid not null references public.players(id) on delete cascade,
  score text not null,
  date date not null,
  match_type text not null,
  status text not null,
  confirmed_by uuid[] not null default '{}'
);

create table if not exists public.challenges (
  id uuid primary key default uuid_generate_v4(),
  from_id uuid not null references public.players(id) on delete cascade,
  to_id uuid not null references public.players(id) on delete cascade,
  created_at date not null,
  match_type text not null,
  status text not null,
  match_id uuid references public.matches(id) on delete set null
);
