-- Kitaab Aur Main — Supabase schema
-- Run this in the Supabase SQL editor (Project > SQL Editor > New Query)

-- 1. Enable UUID generation
create extension if not exists "pgcrypto";

-- 2. Books table
create table if not exists books (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),

  -- Book info
  title_urdu text not null,
  title_roman text,
  author text not null,
  genre text not null,
  condition text not null check (condition in ('بالکل نئی', 'بہتر حالت', 'پرانی')),
  description text,
  publisher text,
  publication_year int,
  isbn text,

  -- Availability & pricing
  rental_price numeric,
  availability text not null default 'دستیاب ہے' check (
    availability in ('دستیاب ہے', 'دستیاب نہیں', 'صرف تبادلہ')
  ),

  -- Owner info (publicly displayed per requirements — no auth)
  owner_name text not null,
  owner_phone text not null,
  owner_city text not null,

  -- Images
  cover_image_url text,
  gallery_image_urls text[] default '{}'
);

create index if not exists books_genre_idx on books (genre);
create index if not exists books_city_idx on books (owner_city);
create index if not exists books_created_at_idx on books (created_at desc);

-- Simple full text search index across title/author
alter table books add column if not exists search_vector tsvector
  generated always as (
    to_tsvector('simple', coalesce(title_urdu,'') || ' ' || coalesce(title_roman,'') || ' ' || coalesce(author,''))
  ) stored;
create index if not exists books_search_idx on books using gin (search_vector);

-- 3. Comments table (public comments, no login required)
create table if not exists comments (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  book_id uuid not null references books (id) on delete cascade,
  reviewer_name text not null,
  comment_text text not null
);

create index if not exists comments_book_id_idx on comments (book_id);

-- 4. Row Level Security
-- Per requirements: no login, fully public directory.
-- Anyone can read. Anyone can insert (public submission form).
-- No one can update/delete via the public anon key (prevents tampering).

alter table books enable row level security;
alter table comments enable row level security;

create policy "Public can read books"
  on books for select
  using (true);

create policy "Public can insert books"
  on books for insert
  with check (true);

create policy "Public can read comments"
  on comments for select
  using (true);

create policy "Public can insert comments"
  on comments for insert
  with check (true);

-- 5. Storage bucket for book cover/gallery images
-- Run in SQL editor OR create manually via Dashboard > Storage > New Bucket "book-images" (public)
insert into storage.buckets (id, name, public)
values ('book-images', 'book-images', true)
on conflict (id) do nothing;

create policy "Public can view book images"
  on storage.objects for select
  using (bucket_id = 'book-images');

create policy "Public can upload book images"
  on storage.objects for insert
  with check (bucket_id = 'book-images');
