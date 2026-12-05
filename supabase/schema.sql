-- ============================================================================
--  ФАЙЛОВЫЙ АРХИВ / МЕДИАПОРТАЛ — схема Supabase
--  Выполнить ЦЕЛИКОМ в Supabase Dashboard → SQL Editor → New query → Run
--  Повторный запуск безопасен (используются IF NOT EXISTS / DROP POLICY IF EXISTS).
-- ============================================================================

-- ---------------------------------------------------------------------------
-- 1. РАСШИРЕНИЯ
-- ---------------------------------------------------------------------------
create extension if not exists "pgcrypto";   -- gen_random_uuid()

-- ---------------------------------------------------------------------------
-- 2. ПЕРЕЧИСЛЕНИЕ КАТЕГОРИЙ
--    archive — документы, программы, архивы (.zip/.rar/.7z/.pdf/.exe …)
--    photo   — изображения (.jpg/.png/.webp/.gif)
--    video   — видео (.mp4/.webm/.mov)
--    audio   — музыка (.mp3/.wav/.ogg/.flac)
-- ---------------------------------------------------------------------------
do $$
begin
  if not exists (select 1 from pg_type where typname = 'media_category') then
    create type public.media_category as enum ('archive', 'photo', 'video', 'audio');
  end if;
end $$;

-- ---------------------------------------------------------------------------
-- 3. ТАБЛИЦА МЕТАДАННЫХ ФАЙЛОВ
-- ---------------------------------------------------------------------------
create table if not exists public.media_items (
  id            uuid primary key default gen_random_uuid(),
  title         text        not null,
  description   text        not null default '',
  category      public.media_category not null default 'archive',
  tags          text[]      not null default '{}',

  -- путь объекта внутри бакета Storage (для удаления/обновления)
  file_path     text        not null unique,
  -- публичный URL для скачивания/воспроизведения
  file_url      text        not null,
  -- служебная информация о файле
  file_size     bigint      not null default 0,     -- в байтах
  mime_type     text        not null default 'application/octet-stream',
  file_ext      text        not null default '',

  downloads     integer     not null default 0,     -- счётчик скачиваний

  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

-- Индексы для быстрой фильтрации по разделам и сортировки по дате
create index if not exists idx_media_items_category   on public.media_items (category);
create index if not exists idx_media_items_created_at on public.media_items (created_at desc);

-- GIN-индекс по массиву тегов (поиск «содержит тег»)
create index if not exists idx_media_items_tags on public.media_items using gin (tags);

-- Полнотекстовый индекс для «живого поиска» по названию/описанию
create index if not exists idx_media_items_search
  on public.media_items
  using gin (
    to_tsvector('simple', coalesce(title, '') || ' ' || coalesce(description, '') || ' ' || array_to_string(tags, ' '))
  );

-- ---------------------------------------------------------------------------
-- 4. АВТООБНОВЛЕНИЕ updated_at
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end $$;

drop trigger if exists trg_media_items_updated_at on public.media_items;
create trigger trg_media_items_updated_at
  before update on public.media_items
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- 5. СЧЁТЧИК СКАЧИВАНИЙ (вызывается с клиента при нажатии «Скачать»)
--    SECURITY DEFINER — разрешает инкремент даже анонимным посетителям,
--    но меняет только счётчик, а не содержимое записей.
-- ---------------------------------------------------------------------------
create or replace function public.increment_downloads(item_id uuid)
returns void
language sql
security definer
set search_path = public
as $$
  update public.media_items
     set downloads = downloads + 1
   where id = item_id;
$$;

-- Право на вызов — у всех (включая anon)
grant execute on function public.increment_downloads(uuid) to anon, authenticated;

-- ============================================================================
-- 6. ROW LEVEL SECURITY — ТАБЛИЦА media_items
-- ============================================================================
alter table public.media_items enable row level security;

-- ЧИТАТЬ могут все (и анонимы, и авторизованные)
drop policy if exists "public_read_media" on public.media_items;
create policy "public_read_media"
  on public.media_items
  for select
  to anon, authenticated
  using (true);

-- ДОБАВИТЬ запись — только авторизованный админ
drop policy if exists "admin_insert_media" on public.media_items;
create policy "admin_insert_media"
  on public.media_items
  for insert
  to authenticated
  with check (true);

-- ИЗМЕНИТЬ запись — только авторизованный админ
drop policy if exists "admin_update_media" on public.media_items;
create policy "admin_update_media"
  on public.media_items
  for update
  to authenticated
  using (true)
  with check (true);

-- УДАЛИТЬ запись — только авторизованный админ
drop policy if exists "admin_delete_media" on public.media_items;
create policy "admin_delete_media"
  on public.media_items
  for delete
  to authenticated
  using (true);

-- ============================================================================
-- 7. ХРАНИЛИЩЕ (STORAGE) — бакет и политики для объектов
-- ============================================================================

-- Публичный бакет «media» (публичный = можно отдавать прямые публичные URL)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, null, null)
on conflict (id) do update
  set public = excluded.public;

-- Объекты хранятся в папках по категориям: archive/…, photo/…, video/…, audio/…
-- Пример path_id: 'archive/report-2026.pdf', 'photo/sunset.jpg'

alter table storage.objects enable row level security;

-- ЧИТАТЬ / СКАЧИВАТЬ / СМОТРЕТЬ объекты могут все
drop policy if exists "public_read_storage" on storage.objects;
create policy "public_read_storage"
  on storage.objects
  for select
  to anon, authenticated
  using (bucket_id = 'media');

-- ЗАГРУЗИТЬ объект — только авторизованный админ (в бакет media)
drop policy if exists "admin_upload_storage" on storage.objects;
create policy "admin_upload_storage"
  on storage.objects
  for insert
  to authenticated
  with check (bucket_id = 'media');

-- ЗАМЕНИТЬ объект — только авторизованный админ
drop policy if exists "admin_update_storage" on storage.objects;
create policy "admin_update_storage"
  on storage.objects
  for update
  to authenticated
  using (bucket_id = 'media')
  with check (bucket_id = 'media');

-- УДАЛИТЬ объект — только авторизованный админ
drop policy if exists "admin_delete_storage" on storage.objects;
create policy "admin_delete_storage"
  on storage.objects
  for delete
  to authenticated
  using (bucket_id = 'media');

-- ============================================================================
--  ГОТОВО. Схема применена.
-- ============================================================================
