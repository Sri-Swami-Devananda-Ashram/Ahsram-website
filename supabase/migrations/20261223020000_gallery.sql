-- DRAFT: review before running in the Supabase SQL editor (or `supabase db push`).
-- Requires 20261222000000_profiles_rls.sql (for public.is_staff()).
--
-- Gallery albums, their photos, and the "gallery" storage bucket for the image files.
-- Columns match GalleryAlbum and GalleryPhoto in packages/types/src/content.ts
-- (snake_case here, camelCase in the data layer).
-- Multilingual text is jsonb shaped like LocalizedText: {"en": "...", "hi"?: "...", "te"?: "..."}.
-- As with public.events, the app sets updated_at when it saves a change.
--
-- GalleryAlbum.photoCount is NOT a column: the data layer counts photos when it reads albums
-- (e.g. select '*, gallery_photos(count)'). The count follows RLS, so visitors see the number
-- of photos they can actually view and staff see the full number.
--
-- Access:
--   * anyone (anon or signed in) can read albums with status = 'published', and photos that
--     have publish_approved = true AND belong to a published album
--   * staff (public.is_staff()) can read every row and add, edit and delete rows
--   * image files are public to view by URL (public bucket); only staff can upload,
--     replace, list and delete them
--
-- Safety: this migration only creates new objects. It uses no "if not exists" and no
-- "drop ... if exists": if a table, index, policy or the bucket already exists, it stops
-- with an error instead of changing or replacing anything.

-- ---------------------------------------------------------------------------
-- 1. Albums
-- ---------------------------------------------------------------------------

create table public.gallery_albums (
  id               uuid primary key default gen_random_uuid(),
  title            jsonb not null
                     check (jsonb_typeof(title) = 'object'
                            and coalesce(jsonb_typeof(title -> 'en'), '') = 'string'
                            and btrim(title ->> 'en') <> ''),
  description      jsonb
                     check (description is null
                            or (jsonb_typeof(description) = 'object'
                                and coalesce(jsonb_typeof(description -> 'en'), '') = 'string')),
  cover_image_url  text
                     check (cover_image_url is null or char_length(cover_image_url) <= 2000),
  status           text not null default 'draft'
                     check (status in ('draft', 'published', 'archived')),
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

-- Public list: published albums, newest first.
create index gallery_albums_status_created_at_idx
  on public.gallery_albums (status, created_at desc);

alter table public.gallery_albums enable row level security;

create policy "Public read published albums"
  on public.gallery_albums for select
  to anon, authenticated
  using (status = 'published');

create policy "Staff read all albums"
  on public.gallery_albums for select
  to authenticated
  using ((select public.is_staff()));

create policy "Staff add albums"
  on public.gallery_albums for insert
  to authenticated
  with check ((select public.is_staff()));

create policy "Staff edit albums"
  on public.gallery_albums for update
  to authenticated
  using ((select public.is_staff()))
  with check ((select public.is_staff()));

create policy "Staff delete albums"
  on public.gallery_albums for delete
  to authenticated
  using ((select public.is_staff()));

-- Supabase grants everything on new tables by default; narrow it to what the policies use.
revoke all on table public.gallery_albums from public, anon, authenticated;
grant select on table public.gallery_albums to anon;
grant select, insert, update, delete on table public.gallery_albums to authenticated;

-- ---------------------------------------------------------------------------
-- 2. Photos
-- ---------------------------------------------------------------------------

create table public.gallery_photos (
  id                uuid primary key default gen_random_uuid(),
  -- An album cannot be deleted while it still has photos: delete its photos first.
  album_id          uuid not null references public.gallery_albums (id) on delete restrict,
  image_url         text not null
                      check (btrim(image_url) <> '' and char_length(image_url) <= 2000),
  -- The file's path inside the "gallery" storage bucket.
  storage_path      text not null unique
                      check (btrim(storage_path) <> '' and char_length(storage_path) <= 500),
  caption           jsonb
                      check (caption is null
                             or (jsonb_typeof(caption) = 'object'
                                 and coalesce(jsonb_typeof(caption -> 'en'), '') = 'string')),
  -- Permission to publish confirmed by the Ashram. Off until staff tick it.
  publish_approved  boolean not null default false,
  sort_order        integer not null default 0,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);

-- Photos of one album in display order (also serves the foreign key and the public policy).
create index gallery_photos_album_order_idx
  on public.gallery_photos (album_id, sort_order, created_at);

alter table public.gallery_photos enable row level security;

-- Photos have no status of their own: a photo is "published" when it is approved AND its
-- album is published. The album lookup runs under the albums' own RLS, so for visitors it
-- only ever finds published albums anyway; the status test keeps the rule explicit.
create policy "Public read published photos"
  on public.gallery_photos for select
  to anon, authenticated
  using (
    publish_approved
    and exists (
      select 1
      from public.gallery_albums a
      where a.id = gallery_photos.album_id
        and a.status = 'published'
    )
  );

create policy "Staff read all photos"
  on public.gallery_photos for select
  to authenticated
  using ((select public.is_staff()));

create policy "Staff add photos"
  on public.gallery_photos for insert
  to authenticated
  with check ((select public.is_staff()));

create policy "Staff edit photos"
  on public.gallery_photos for update
  to authenticated
  using ((select public.is_staff()))
  with check ((select public.is_staff()));

create policy "Staff delete photos"
  on public.gallery_photos for delete
  to authenticated
  using ((select public.is_staff()));

revoke all on table public.gallery_photos from public, anon, authenticated;
grant select on table public.gallery_photos to anon;
grant select, insert, update, delete on table public.gallery_photos to authenticated;

-- ---------------------------------------------------------------------------
-- 3. Storage bucket for the image files
-- ---------------------------------------------------------------------------

-- Public bucket: files are served at
--   https://<project>.supabase.co/storage/v1/object/public/gallery/<path>
-- without any policy check, so anyone with a file's URL can view it.
-- Plain insert (no "on conflict"): stops with an error if a "gallery" bucket already exists.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'gallery',
  'gallery',
  true,
  10485760, -- 10 MB (10 × 1024 × 1024 bytes)
  array['image/jpeg', 'image/png', 'image/webp']
);

-- Policies on storage.objects apply to every bucket, so each one is limited to "gallery".
-- No select policy for anon: visitors cannot list the bucket, only open files by URL.
-- Replacing a file (upload with upsert) needs select + insert + update.

create policy "Gallery: staff list files"
  on storage.objects for select
  to authenticated
  using (bucket_id = 'gallery' and (select public.is_staff()));

create policy "Gallery: staff upload files"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'gallery' and (select public.is_staff()));

create policy "Gallery: staff replace files"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'gallery' and (select public.is_staff()))
  with check (bucket_id = 'gallery' and (select public.is_staff()));

create policy "Gallery: staff delete files"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'gallery' and (select public.is_staff()));

-- ---------------------------------------------------------------------------
-- 4. Tell PostgREST (the Supabase API) about the new tables.
-- ---------------------------------------------------------------------------

notify pgrst, 'reload schema';
