# MOMENA

Landing page jasa pembuatan website couple / wedding couple — dibangun dengan Astro, TypeScript, Tailwind CSS, dan Supabase.

## Fitur

- **Landing page publik** — Hero, tentang, katalog template, paket harga, alur pemesanan, portfolio, testimoni, FAQ, CTA WhatsApp
- **Katalog template** — Filter kategori, detail template, pilih paket + WhatsApp
- **Admin panel** — CRUD template, paket, portfolio, testimoni, FAQ, konten landing, pengaturan WhatsApp
- **Lead tracking** — Setiap klik WhatsApp menyimpan lead ke Supabase sebelum redirect
- **WhatsApp deep link** — `https://wa.me/{nomor}?text={pesan}` tanpa API resmi

## Tech Stack

- [Astro 7](https://astro.build) (SSR mode)
- TypeScript
- Tailwind CSS v4
- Supabase (Database + Auth + RLS)

## Persyaratan

- Node.js >= 22.12.0
- Akun [Supabase](https://supabase.com)

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Environment variables

Salin `.env.example` ke `.env`:

```bash
cp .env.example .env
```

Isi dengan kredensial Supabase project Anda:

```env
PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

### 3. Setup database Supabase

1. Buka **Supabase Dashboard → SQL Editor**
2. Jalankan seluruh isi file `supabase/migrations/001_initial_schema.sql`
3. Migration akan membuat tabel, RLS policies, trigger, dan seed data demo

### 4. Buat admin user

1. Buka **Supabase Dashboard → Authentication → Users**
2. Klik **Add user** → buat user dengan email & password
3. Trigger otomatis akan membuat row di tabel `profiles` dengan role `admin`

### 5. Jalankan dev server

```bash
npm run dev
```

Buka:
- Landing page: [http://localhost:4321](http://localhost:4321)
- Admin login: [http://localhost:4321/admin/login](http://localhost:4321/admin/login)

## Struktur Folder

```
src/
├── components/
│   ├── public/          # Komponen landing page
│   └── admin/           # Komponen admin panel
├── layouts/
│   ├── PublicLayout.astro
│   └── AdminLayout.astro
├── pages/
│   ├── index.astro
│   ├── katalog/
│   ├── admin/
│   └── api/
├── lib/
│   ├── supabase.ts
│   ├── whatsapp.ts
│   ├── auth.ts
│   └── utils.ts
├── types/
│   └── database.ts
└── styles/
    └── global.css
supabase/
└── migrations/
    └── 001_initial_schema.sql
```

## Alur WhatsApp

1. User memilih template dan/atau paket di landing page
2. Klik CTA WhatsApp → request ke `/api/whatsapp?template_id=...&package_id=...`
3. Server:
   - Ambil pengaturan WhatsApp dari Supabase
   - Generate pesan otomatis
   - Simpan lead ke tabel `leads`
   - Redirect ke `wa.me` dengan pesan encoded
4. Admin melihat lead di `/admin/leads`

## Scripts

| Command | Action |
|---------|--------|
| `npm run dev` | Dev server di localhost:4321 |
| `npm run build` | Build production |
| `npm run preview` | Preview build |

## Admin Panel Menu

- Dashboard — statistik & lead terbaru
- Katalog Template — CRUD template
- Paket Layanan — CRUD paket
- Portfolio — CRUD portfolio
- Testimoni — CRUD testimoni
- FAQ — CRUD FAQ
- Konten Landing — edit section hero, about, order flow, CTA
- WhatsApp — nomor admin & pesan default
- Leads — daftar & update status lead

## Row Level Security

- **Public**: read data `is_active = true`, insert ke `leads`
- **Admin** (logged in + role admin): full CRUD semua tabel

## Design

Brand MOMENA — romantic, elegant, premium:
- Warna: cream, dusty pink, warm brown, muted gold, charcoal
- Font: Cormorant Garamond (display) + DM Sans (body)
