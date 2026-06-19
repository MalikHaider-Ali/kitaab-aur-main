# کتاب اور میں (Kitaab Aur Main)

Public Urdu book exchange directory — Next.js (App Router) + Tailwind CSS + Supabase, with Lenis smooth scroll and Framer Motion animations. No login/auth, exactly as specified in the requirements doc.

---

## 1. What's inside

```
src/
  app/
    layout.tsx              Root layout: fonts, Navbar, Footer, Lenis provider
    globals.css              Tailwind + custom utilities (input-underline, parchment-texture)
    page.tsx                 Home page (hero, genre filters, book grid, how-it-works)
    book/[id]/page.tsx       Book Detail page (gallery, owner contact, comments, similar books)
    list-a-book/page.tsx     Public "List a Book" form
    search/page.tsx          Search results page (filters, sort, pagination)
  components/
    Navbar.tsx
    Footer.tsx
    BookCard.tsx              Reusable book card (grid + similar books)
    GenreFilter.tsx           Genre filter chip row
    FadeIn.tsx                 Framer Motion scroll-reveal wrapper
    SmoothScrollProvider.tsx   Lenis smooth scroll, wraps the app
  lib/
    supabase.ts               Supabase client
    books.ts                  All Supabase queries (one place, easy to audit)
  types/
    database.ts                TypeScript types + constants (genres, cities, conditions)
supabase/
  schema.sql                  Full SQL schema, RLS policies, storage bucket setup
```

Tailwind config (`tailwind.config.js`) is a 1:1 port of the design tokens from your `code.html` reference — same colors, spacing, border radii, font sizes — so the UI matches your mockups exactly.

---

## 2. Step 1 — Create your Supabase project

1. Go to **https://supabase.com** → sign in → **New Project**.
2. Pick a name (e.g. `kitaab-aur-main`), a database password (save it somewhere), and a region close to Pakistan (e.g. Singapore).
3. Wait ~2 minutes for provisioning.
4. In the left sidebar go to **Project Settings → API**. Copy:
   - **Project URL** → this is `NEXT_PUBLIC_SUPABASE_URL`
   - **anon / public key** → this is `NEXT_PUBLIC_SUPABASE_ANON_KEY`

## 3. Step 2 — Run the database schema

1. In Supabase, open **SQL Editor → New query**.
2. Open `supabase/schema.sql` from this project, paste the whole file in, and click **Run**.

This creates:
- `books` table (all fields from your requirements doc: titles, author, genre, condition, price, availability, owner name/phone/city, images) with a generated full-text **search_vector** column for fast search.
- `comments` table (public, no login).
- **Row Level Security** policies: anyone can `SELECT` and `INSERT`, no one can `UPDATE`/`DELETE` via the public key — matches "no login, but don't let randoms edit other people's listings."
- A public **Storage bucket** called `book-images` for cover photo uploads, with public read + public upload policies.

If the storage bucket insert fails (sometimes the `storage.buckets` table needs the bucket created via UI first), go to **Storage → New bucket**, name it exactly `book-images`, toggle **Public bucket** on, then re-run just the two `create policy ... on storage.objects` statements at the bottom of the file.

## 4. Step 3 — Configure environment variables

In the project root, create `.env.local` (copy from `.env.local.example`):

```bash
cp .env.local.example .env.local
```

Then edit `.env.local`:

```
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-public-key
```

**Never commit `.env.local`** — it's already in `.gitignore` by default from `create-next-app`.

## 5. Step 4 — Install and run

```bash
npm install
npm run dev
```

Visit **http://localhost:3000**.

To seed some test data quickly, go to **List a Book** in the nav and submit a few books — they'll show up instantly on the home page and in search (no admin approval, per your requirements).

## 6. Step 5 — Build & deploy

```bash
npm run build
npm start
```

**Deploying (recommended: Vercel):**
1. Push this repo to GitHub.
2. Import it in Vercel.
3. Add the two env vars (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`) in Vercel's Project Settings → Environment Variables.
4. Deploy.

---

## 7. How each requirement maps to the code

| Requirement | Where |
|---|---|
| Browse catalog, no login | `app/page.tsx` — fetches via `getBooks()`, no auth check anywhere |
| Genre filter chips | `components/GenreFilter.tsx` |
| Book card: cover, titles, author, genre, condition, price, availability, owner name/phone/city | `components/BookCard.tsx` |
| Book Detail: gallery, full info, owner contact card, WhatsApp button | `app/book/[id]/page.tsx` — `waLink()` converts `03XX...` to `wa.me/92XX...` |
| Similar books | `getSimilarBooks()` in `lib/books.ts`, same genre, excludes current |
| Public comments, no login | `comments` table + `getComments()`/`createComment()`, rendered on detail page |
| List a Book form (all fields, validation, success message) | `app/list-a-book/page.tsx` — matches your `code.html` form 1:1, plus working Supabase insert + image upload |
| Search + filters (genre, condition, price range, city, availability, author) + sort + pagination (20/page) | `app/search/page.tsx` + `searchBooks()` |
| RTL Urdu throughout | `dir="rtl"` set at `<html>` level in `layout.tsx`; all Urdu-bearing text uses `font-urdu-body` / `font-urdu-title` (Noto Nastaliq Urdu) |
| No login/admin/payments/messaging | Intentionally absent — out of scope per your doc |

## 8. Animations

- **Lenis** (`components/SmoothScrollProvider.tsx`) wraps the whole app in `layout.tsx` and drives a `requestAnimationFrame` loop for buttery scroll on every page.
- **Framer Motion**:
  - `components/FadeIn.tsx` — scroll-triggered fade/slide-up, used on book grids, "How It Works" steps, form sections.
  - `BookCard` has a `whileHover={{ y: -4 }}` lift.
  - Book Detail gallery image swap uses `AnimatePresence` for a crossfade.
  - The "List a Book" success banner animates in with `AnimatePresence`.

## 9. Notes & next steps you may want

- **Phone validation** in the List a Book form uses a loose Pakistani mobile pattern (`0XXX-XXXXXXX`). Tighten it if you want to enforce exact carrier prefixes.
- **Image optimization**: the app uses plain `<img>` tags (not `next/image`) so it works with any Supabase Storage URL without extra config. If you want Next.js's automatic image optimization, add your Supabase project's hostname to `images.remotePatterns` in `next.config.ts` and swap `<img>` for `<Image>`.
- **Reporting inappropriate listings**: the requirements doc says "rely on community reporting" — there's no UI for this yet; a simple `reports` table + a "Report" button on the book card would be a natural follow-up.
- The `gallery_image_urls` field exists in the schema for the up-to-5-image gallery, but the List a Book form currently only uploads one cover image — extending it to multi-image upload is a small addition to `list-a-book/page.tsx` if you need it.
