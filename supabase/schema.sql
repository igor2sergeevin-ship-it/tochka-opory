-- =====================================================================
-- «Точка Опоры» — Supabase PostgreSQL Schema & Row Level Security (RLS)
-- Запустите этот скрипт один раз в:
-- Supabase Dashboard → SQL Editor → New query → Run
-- =====================================================================

-- 1. Профили учеников (связаны с auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null,
  grade text not null default '9 класс' check (grade in ('9 класс', '10 класс', '11 класс')),
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Profiles: user can view own"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Profiles: user can update own"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

create policy "Profiles: user can insert own"
  on public.profiles for insert
  with check (auth.uid() = id);

-- Автосоздание профиля при регистрации
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, grade)
  values (
    new.id,
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''), split_part(new.email, '@', 1)),
    case
      when new.raw_user_meta_data ->> 'grade' in ('9 класс', '10 класс', '11 класс')
        then new.raw_user_meta_data ->> 'grade'
      else '9 класс'
    end
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 2. Отзывы учеников (публичное чтение, публикация и удаление — владельцем)
create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  author_name text not null check (char_length(author_name) between 2 and 60),
  grade text not null check (grade in ('9 класс', '10 класс', '11 класс')),
  subject text not null check (
    subject in ('Математика', 'Физика', 'Химия', 'Информатика', 'Английский язык', 'Русский язык')
  ),
  tutor_name text,
  rating smallint not null check (rating between 1 and 5),
  text text not null check (char_length(text) between 5 and 800),
  created_at timestamptz not null default now()
);

alter table public.reviews enable row level security;

create policy "Reviews: public read"
  on public.reviews for select
  using (true);

create policy "Reviews: authenticated insert own"
  on public.reviews for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "Reviews: owner delete"
  on public.reviews for delete
  to authenticated
  using (auth.uid() = user_id);

-- 3. Заявки на занятия (доступны только самому ученику)
create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  tutor_name text not null default 'Любой свободный учитель',
  subject text not null,
  grade text not null check (grade in ('9 класс', '10 класс', '11 класс')),
  slot text,
  topic text,
  contact text not null,
  status text not null default 'new' check (status in ('new', 'confirmed', 'done', 'cancelled')),
  created_at timestamptz not null default now()
);

alter table public.bookings enable row level security;

create policy "Bookings: owner select"
  on public.bookings for select
  to authenticated
  using (auth.uid() = user_id);

create policy "Bookings: owner insert"
  on public.bookings for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "Bookings: owner delete"
  on public.bookings for delete
  to authenticated
  using (auth.uid() = user_id);

-- 4. Сессии Pomodoro (статистика фокусировки ученика)
create table if not exists public.study_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  subject text not null,
  duration_min smallint not null check (duration_min in (25, 50)),
  created_at timestamptz not null default now()
);

alter table public.study_sessions enable row level security;

create policy "Study sessions: owner select"
  on public.study_sessions for select
  to authenticated
  using (auth.uid() = user_id);

create policy "Study sessions: owner insert"
  on public.study_sessions for insert
  to authenticated
  with check (auth.uid() = user_id);

-- Индексы для быстрой сортировки
create index if not exists idx_reviews_created_at on public.reviews (created_at desc);
create index if not exists idx_bookings_user_created on public.bookings (user_id, created_at desc);
create index if not exists idx_study_sessions_user on public.study_sessions (user_id, created_at desc);
