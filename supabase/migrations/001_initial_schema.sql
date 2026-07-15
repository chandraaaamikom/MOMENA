-- MOMENA initial schema
-- Run this in Supabase SQL Editor or via CLI migration

-- Extensions
create extension if not exists "pgcrypto";

-- Profiles (admin users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  role text not null default 'admin',
  created_at timestamptz not null default now()
);

-- Templates
create table if not exists public.templates (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  description text not null default '',
  category text not null default 'classic',
  thumbnail_url text not null default '',
  preview_url text not null default '',
  price_start integer not null default 0,
  is_featured boolean not null default false,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Packages
create table if not exists public.packages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text not null default '',
  price integer not null default 0,
  features jsonb not null default '[]'::jsonb,
  is_popular boolean not null default false,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Portfolios
create table if not exists public.portfolios (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  client_name text not null default '',
  description text not null default '',
  image_url text not null default '',
  website_url text not null default '',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Testimonials
create table if not exists public.testimonials (
  id uuid primary key default gen_random_uuid(),
  client_name text not null,
  role text not null default '',
  message text not null,
  rating integer not null default 5 check (rating >= 1 and rating <= 5),
  image_url text not null default '',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- FAQs
create table if not exists public.faqs (
  id uuid primary key default gen_random_uuid(),
  question text not null,
  answer text not null,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Landing content (CMS sections)
create table if not exists public.landing_content (
  id uuid primary key default gen_random_uuid(),
  section_key text not null unique,
  title text not null default '',
  subtitle text not null default '',
  content text not null default '',
  image_url text not null default '',
  metadata jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- WhatsApp settings
create table if not exists public.whatsapp_settings (
  id uuid primary key default gen_random_uuid(),
  admin_phone text not null default '6281234567890',
  default_message text not null default 'Halo MOMENA, saya tertarik membuat website couple.',
  is_active boolean not null default true,
  updated_at timestamptz not null default now()
);

-- Leads
create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  name text,
  phone text,
  template_id uuid references public.templates(id) on delete set null,
  package_id uuid references public.packages(id) on delete set null,
  message text not null default '',
  source text not null default 'landing_page',
  status text not null default 'new' check (status in ('new', 'contacted', 'deal', 'cancelled')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Updated_at triggers
create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger templates_updated_at before update on public.templates
  for each row execute function public.set_updated_at();
create trigger packages_updated_at before update on public.packages
  for each row execute function public.set_updated_at();
create trigger portfolios_updated_at before update on public.portfolios
  for each row execute function public.set_updated_at();
create trigger testimonials_updated_at before update on public.testimonials
  for each row execute function public.set_updated_at();
create trigger faqs_updated_at before update on public.faqs
  for each row execute function public.set_updated_at();
create trigger landing_content_updated_at before update on public.landing_content
  for each row execute function public.set_updated_at();
create trigger whatsapp_settings_updated_at before update on public.whatsapp_settings
  for each row execute function public.set_updated_at();
create trigger leads_updated_at before update on public.leads
  for each row execute function public.set_updated_at();

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, role)
  values (new.id, new.email, 'admin');
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Helper: check admin role
create or replace function public.is_admin()
returns boolean as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$ language sql stable security definer;

-- RLS
alter table public.profiles enable row level security;
alter table public.templates enable row level security;
alter table public.packages enable row level security;
alter table public.portfolios enable row level security;
alter table public.testimonials enable row level security;
alter table public.faqs enable row level security;
alter table public.landing_content enable row level security;
alter table public.whatsapp_settings enable row level security;
alter table public.leads enable row level security;

-- Profiles policies
create policy "Admins can read own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Admins can update own profile"
  on public.profiles for update
  using (auth.uid() = id);

-- Public read policies (active only)
create policy "Public read active templates"
  on public.templates for select
  using (is_active = true or public.is_admin());

create policy "Public read active packages"
  on public.packages for select
  using (is_active = true or public.is_admin());

create policy "Public read active portfolios"
  on public.portfolios for select
  using (is_active = true or public.is_admin());

create policy "Public read active testimonials"
  on public.testimonials for select
  using (is_active = true or public.is_admin());

create policy "Public read active faqs"
  on public.faqs for select
  using (is_active = true or public.is_admin());

create policy "Public read landing content"
  on public.landing_content for select
  using (true);

create policy "Public read whatsapp settings"
  on public.whatsapp_settings for select
  using (is_active = true or public.is_admin());

-- Admin CRUD policies
create policy "Admin manage templates"
  on public.templates for all
  using (public.is_admin())
  with check (public.is_admin());

create policy "Admin manage packages"
  on public.packages for all
  using (public.is_admin())
  with check (public.is_admin());

create policy "Admin manage portfolios"
  on public.portfolios for all
  using (public.is_admin())
  with check (public.is_admin());

create policy "Admin manage testimonials"
  on public.testimonials for all
  using (public.is_admin())
  with check (public.is_admin());

create policy "Admin manage faqs"
  on public.faqs for all
  using (public.is_admin())
  with check (public.is_admin());

create policy "Admin manage landing content"
  on public.landing_content for all
  using (public.is_admin())
  with check (public.is_admin());

create policy "Admin manage whatsapp settings"
  on public.whatsapp_settings for all
  using (public.is_admin())
  with check (public.is_admin());

-- Leads: public insert, admin read/update
create policy "Public can insert leads"
  on public.leads for insert
  with check (true);

create policy "Admin manage leads"
  on public.leads for select
  using (public.is_admin());

create policy "Admin update leads"
  on public.leads for update
  using (public.is_admin())
  with check (public.is_admin());

create policy "Admin delete leads"
  on public.leads for delete
  using (public.is_admin());

-- Seed data
insert into public.whatsapp_settings (admin_phone, default_message)
values (
  '6281234567890',
  'Halo MOMENA, saya tertarik membuat website couple.'
) on conflict do nothing;

insert into public.landing_content (section_key, title, subtitle, content, metadata) values
  ('hero', 'Website Couple Elegan untuk Momen yang Tak Terlupakan', 'MOMENA menghadirkan website undangan digital yang intim, elegan, dan siap dibagikan — dirancang khusus untuk pasangan modern.', '', '{"cta_primary":"Lihat Katalog","cta_secondary":"Konsultasi WhatsApp"}'::jsonb),
  ('about', 'Tentang MOMENA', 'Studio kreatif untuk website couple premium', 'MOMENA adalah layanan pembuatan website couple yang menggabungkan estetika wedding invitation modern dengan pengalaman digital yang mulus. Setiap template dirancang dengan perhatian pada tipografi, foto, dan alur cerita cinta Anda.', '{}'::jsonb),
  ('order_flow', 'Alur Pemesanan', 'Proses sederhana, hasil maksimal', '', '{"steps":["Pilih template","Pilih paket","Kirim data pasangan","Website diproses","Website siap dibagikan"]}'::jsonb),
  ('cta_final', 'Siap Memulai?', 'Konsultasi gratis via WhatsApp — tim MOMENA siap membantu.', '', '{}'::jsonb)
on conflict (section_key) do nothing;

insert into public.templates (title, slug, description, category, thumbnail_url, preview_url, price_start, is_featured, is_active) values
  ('Ethereal Bloom', 'ethereal-bloom', 'Template romantis dengan tipografi serif elegan, animasi soft scroll, dan galeri foto fullscreen.', 'romantic', 'https://images.unsplash.com/photo-1519741497674-611481863552?w=800&q=80', 'https://example.com/preview/ethereal-bloom', 899000, true, true),
  ('Minimal Vows', 'minimal-vows', 'Desain minimalis Scandinavian dengan palet cream dan gold accent — perfect untuk pasangan yang suka simplicity.', 'minimal', 'https://images.unsplash.com/photo-1465495976277-8127dc545168?w=800&q=80', 'https://example.com/preview/minimal-vows', 749000, true, true),
  ('Garden Party', 'garden-party', 'Nuansa outdoor wedding dengan ilustrasi botani, countdown timer, dan RSVP digital terintegrasi.', 'garden', 'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?w=800&q=80', 'https://example.com/preview/garden-party', 999000, true, true),
  ('Classic Ivory', 'classic-ivory', 'Template klasik dengan frame ornamen halus, timeline perjalanan cinta, dan section tamu undangan.', 'classic', 'https://images.unsplash.com/photo-1522673607200-164d1b6ce486?w=800&q=80', 'https://example.com/preview/classic-ivory', 849000, false, true),
  ('Modern Noir', 'modern-noir', 'Kontras charcoal dan gold untuk pasangan yang ingin tampil bold dan contemporary.', 'modern', 'https://images.unsplash.com/photo-1606216794074-735e91aa2c92?w=800&q=80', 'https://example.com/preview/modern-noir', 1099000, false, true),
  ('Soft Pastel', 'soft-pastel', 'Palet blush pink dan lavender dengan transisi halus antar section — dreamy dan feminine.', 'romantic', 'https://images.unsplash.com/photo-1529636798458-921d7a089484?w=800&q=80', 'https://example.com/preview/soft-pastel', 799000, false, true)
on conflict (slug) do nothing;

insert into public.packages (name, slug, description, price, features, is_popular, is_active) values
  ('Starter', 'starter', 'Cocok untuk pasangan yang ingin website couple sederhana dan elegan.', 749000, '["1 template pilihan","Custom nama & foto","Countdown hari H","Link shareable","Revisi 1x","Support WhatsApp"]'::jsonb, false, true),
  ('Premium', 'premium', 'Paket terpopuler dengan fitur lengkap dan personalisasi lebih dalam.', 1299000, '["Semua template","Custom domain (.com)","Galeri foto unlimited","RSVP digital","Musik background","Revisi 3x","Prioritas support"]'::jsonb, true, true),
  ('Exclusive', 'exclusive', 'Pengalaman white-glove dengan desain fully custom untuk pasangan spesial.', 2499000, '["Desain custom from scratch","Animasi premium","Video pre-wedding embed","Guest book digital","Live support hari H","Revisi unlimited","Konsultasi desain 1-on-1"]'::jsonb, false, true)
on conflict (slug) do nothing;

insert into public.portfolios (title, client_name, description, image_url, website_url, is_active) values
  ('Rizky & Amira Wedding', 'Rizky & Amira', 'Website couple dengan nuansa garden party dan RSVP 200+ tamu.', 'https://images.unsplash.com/photo-1519741497674-611481863552?w=600&q=80', 'https://example.com/rizky-amira', true),
  ('Daniel & Sarah', 'Daniel & Sarah', 'Minimal vows template dengan custom domain dan galeri pre-wedding.', 'https://images.unsplash.com/photo-1465495976277-8127dc545168?w=600&q=80', 'https://example.com/daniel-sarah', true),
  ('Budi & Siti Classic', 'Budi & Siti', 'Classic ivory dengan timeline 5 tahun perjalanan cinta.', 'https://images.unsplash.com/photo-1522673607200-164d1b6ce486?w=600&q=80', 'https://example.com/budi-siti', true)
on conflict do nothing;

insert into public.testimonials (client_name, role, message, rating, image_url, is_active) values
  ('Amira Putri', 'Pengantin Wanita', 'Website kami dari MOMENA cantik banget! Tamu-tamu bilang paling elegan dari semua undangan digital yang pernah mereka lihat.', 5, 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&q=80', true),
  ('Daniel Wijaya', 'Pengantin Pria', 'Prosesnya gampang, tim responsif via WhatsApp, dan hasil akhirnya beyond expectation. Highly recommended!', 5, 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&q=80', true),
  ('Siti Rahma', 'Wedding Planner', 'Sebagai planner, saya sering rekomendasikan MOMENA ke klien. Kualitas desain premium dengan harga yang reasonable.', 5, 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=200&q=80', true)
on conflict do nothing;

insert into public.faqs (question, answer, sort_order, is_active) values
  ('Berapa lama proses pembuatan website?', 'Proses standar memakan waktu 5–7 hari kerja setelah data lengkap diterima. Paket Exclusive bisa lebih cepat dengan prioritas produksi.', 1, true),
  ('Apakah bisa custom di luar template?', 'Ya! Paket Premium dan Exclusive sudah termasuk personalisasi. Paket Exclusive bahkan fully custom from scratch.', 2, true),
  ('Apakah domain sudah termasuk?', 'Paket Premium dan Exclusive sudah termasuk custom domain (.com) selama 1 tahun. Paket Starter menggunakan subdomain MOMENA.', 3, true),
  ('Bagaimana cara revisi?', 'Kirim feedback via WhatsApp, tim kami akan proses revisi sesuai kuota paket Anda. Revisi minor biasanya selesai dalam 24 jam.', 4, true),
  ('Apakah website bisa diakses setelah hari H?', 'Tentu! Website couple Anda tetap online sebagai kenangan digital. Kami juga tawarkan perpanjangan hosting tahunan.', 5, true)
on conflict do nothing;
