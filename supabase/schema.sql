create extension if not exists "pgcrypto";

create type subscription_status as enum ('active', 'trialing', 'past_due', 'free');
create type league_name as enum ('Bronze', 'Silver', 'Gold', 'Diamond');

create table public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  created_at timestamptz not null default now(),
  stripe_customer_id text unique,
  subscription_status subscription_status not null default 'free'
);

create table public.profiles (
  user_id uuid primary key references public.users(id) on delete cascade,
  display_name text not null,
  current_xp integer not null default 0 check (current_xp >= 0),
  level integer not null default 1 check (level >= 1),
  current_streak integer not null default 0 check (current_streak >= 0),
  highest_streak integer not null default 0 check (highest_streak >= 0),
  last_active_date date,
  streak_freezes_count integer not null default 0 check (streak_freezes_count >= 0),
  current_league league_name not null default 'Bronze'
);

create table public.focus_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  task_name text not null,
  category text not null,
  duration_minutes integer not null check (duration_minutes > 0),
  completed_at timestamptz not null default now()
);

create table public.league_leaderboard (
  league_id text not null,
  user_id uuid not null references public.users(id) on delete cascade,
  weekly_xp integer not null default 0 check (weekly_xp >= 0),
  virtual_bot_scores jsonb not null default '[]'::jsonb,
  week_starts_on date not null,
  updated_at timestamptz not null default now(),
  primary key (league_id, user_id, week_starts_on)
);

create table public.push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  provider text not null default 'onesignal',
  external_id text not null,
  created_at timestamptz not null default now(),
  unique (provider, external_id)
);

create table public.recommendation_reports (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  generated_at timestamptz not null default now(),
  window_start date not null,
  window_end date not null,
  metrics jsonb not null,
  recommendations jsonb not null
);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
as $$
begin
  insert into public.users(id, email)
  values (new.id, new.email);

  insert into public.profiles(user_id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'display_name', split_part(new.email, '@', 1)));

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

alter table public.users enable row level security;
alter table public.profiles enable row level security;
alter table public.focus_logs enable row level security;
alter table public.league_leaderboard enable row level security;
alter table public.push_subscriptions enable row level security;
alter table public.recommendation_reports enable row level security;

create policy "read own user" on public.users for select using (auth.uid() = id);
create policy "read own profile" on public.profiles for select using (auth.uid() = user_id);
create policy "update own profile" on public.profiles for update using (auth.uid() = user_id);
create policy "read own logs" on public.focus_logs for select using (auth.uid() = user_id);
create policy "insert own logs" on public.focus_logs for insert with check (auth.uid() = user_id);
create policy "read own leaderboard" on public.league_leaderboard for select using (auth.uid() = user_id);
create policy "read own reports" on public.recommendation_reports for select using (auth.uid() = user_id);

create or replace function public.award_focus_xp(
  p_user_id uuid,
  p_task_name text,
  p_category text,
  p_duration_minutes integer,
  p_completed_at timestamptz default now()
) returns table (xp_awarded integer, new_total_xp integer, new_level integer)
language plpgsql
security definer
as $$
declare
  v_xp integer := greatest(p_duration_minutes, 1);
  v_total integer;
  v_level integer := 1;
  v_remaining_xp integer;
  v_league_id text;
  v_week date := date_trunc('week', p_completed_at)::date;
  v_current_streak integer;
  v_highest_streak integer;
  v_last_active_date date;
  v_freezes integer;
  v_days_since_active integer;
begin
  insert into public.focus_logs(user_id, task_name, category, duration_minutes, completed_at)
  values (p_user_id, p_task_name, p_category, p_duration_minutes, p_completed_at);

  select current_streak, highest_streak, last_active_date, streak_freezes_count
  into v_current_streak, v_highest_streak, v_last_active_date, v_freezes
  from public.profiles
  where user_id = p_user_id
  for update;

  if v_last_active_date is null then
    v_current_streak := 1;
  else
    v_days_since_active := p_completed_at::date - v_last_active_date;

    if v_days_since_active = 0 then
      v_current_streak := v_current_streak;
    elsif v_days_since_active = 1 then
      v_current_streak := v_current_streak + 1;
    elsif v_freezes > 0 then
      v_freezes := v_freezes - 1;
    else
      v_current_streak := 0;
    end if;
  end if;

  select current_xp + v_xp
  into v_total
  from public.profiles
  where user_id = p_user_id;

  v_remaining_xp := v_total;

  while v_remaining_xp >= (v_level * 100) loop
    v_remaining_xp := v_remaining_xp - (v_level * 100);
    v_level := v_level + 1;
  end loop;

  update public.profiles
  set current_xp = v_total,
      level = v_level,
      current_streak = v_current_streak,
      last_active_date = p_completed_at::date,
      highest_streak = greatest(v_highest_streak, v_current_streak),
      streak_freezes_count = v_freezes
  where user_id = p_user_id
  returning current_xp, level, current_league::text into v_total, v_level, v_league_id;

  insert into public.league_leaderboard(league_id, user_id, weekly_xp, week_starts_on)
  values (v_league_id, p_user_id, v_xp, v_week)
  on conflict (league_id, user_id, week_starts_on)
  do update set weekly_xp = public.league_leaderboard.weekly_xp + excluded.weekly_xp,
                updated_at = now();

  return query select v_xp, v_total, v_level;
end;
$$;
