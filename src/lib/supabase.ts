import { createServerClient, parseCookieHeader } from '@supabase/ssr';
import type { AstroCookies } from 'astro';
import type { Database } from '../types/database';

function getSupabaseEnv() {
  const url = import.meta.env.PUBLIC_SUPABASE_URL;
  const key = import.meta.env.PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) {
    throw new Error(
      'Missing Supabase env vars. Copy .env.example to .env and set PUBLIC_SUPABASE_URL and PUBLIC_SUPABASE_ANON_KEY.',
    );
  }

  return { url, key };
}

export function createSupabaseServerClient(request: Request, cookies: AstroCookies) {
  const { url, key } = getSupabaseEnv();

  return createServerClient<Database>(url, key, {
    cookies: {
      getAll() {
        return parseCookieHeader(request.headers.get('Cookie') ?? '');
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value, options }) => {
          cookies.set(name, value, options);
        });
      },
    },
  });
}

export function createSupabaseAdminClient() {
  const { url, key } = getSupabaseEnv();
  return createServerClient<Database>(url, key, {
    cookies: {
      getAll: () => [],
      setAll: () => {},
    },
  });
}

export async function getWhatsAppSettings(supabase: ReturnType<typeof createSupabaseServerClient>) {
  const { data } = await supabase
    .from('whatsapp_settings')
    .select('*')
    .eq('is_active', true)
    .order('updated_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  return data;
}

export async function getLandingSection(
  supabase: ReturnType<typeof createSupabaseServerClient>,
  sectionKey: string,
) {
  const { data } = await supabase
    .from('landing_content')
    .select('*')
    .eq('section_key', sectionKey)
    .maybeSingle();

  return data;
}

export async function getActiveTemplates(
  supabase: ReturnType<typeof createSupabaseServerClient>,
  options?: { featured?: boolean; category?: string; limit?: number },
) {
  let query = supabase
    .from('templates')
    .select('*')
    .eq('is_active', true)
    .order('created_at', { ascending: false });

  if (options?.featured) {
    query = query.eq('is_featured', true);
  }

  if (options?.category) {
    query = query.eq('category', options.category);
  }

  if (options?.limit) {
    query = query.limit(options.limit);
  }

  const { data } = await query;
  return data ?? [];
}

export async function getTemplateBySlug(
  supabase: ReturnType<typeof createSupabaseServerClient>,
  slug: string,
) {
  const { data } = await supabase
    .from('templates')
    .select('*')
    .eq('slug', slug)
    .eq('is_active', true)
    .maybeSingle();

  return data;
}

export async function getActivePackages(supabase: ReturnType<typeof createSupabaseServerClient>) {
  const { data } = await supabase
    .from('packages')
    .select('*')
    .eq('is_active', true)
    .order('price', { ascending: true });

  return (data ?? []).map((pkg) => ({
    ...pkg,
    features: Array.isArray(pkg.features) ? (pkg.features as string[]) : [],
  }));
}

export async function getPackageBySlug(
  supabase: ReturnType<typeof createSupabaseServerClient>,
  slug: string,
) {
  const { data } = await supabase
    .from('packages')
    .select('*')
    .eq('slug', slug)
    .eq('is_active', true)
    .maybeSingle();

  if (!data) return null;

  return {
    ...data,
    features: Array.isArray(data.features) ? (data.features as string[]) : [],
  };
}

export async function getActivePortfolios(supabase: ReturnType<typeof createSupabaseServerClient>) {
  const { data } = await supabase
    .from('portfolios')
    .select('*')
    .eq('is_active', true)
    .order('created_at', { ascending: false });

  return data ?? [];
}

export async function getActiveTestimonials(supabase: ReturnType<typeof createSupabaseServerClient>) {
  const { data } = await supabase
    .from('testimonials')
    .select('*')
    .eq('is_active', true)
    .order('created_at', { ascending: false });

  return data ?? [];
}

export async function getActiveFaqs(supabase: ReturnType<typeof createSupabaseServerClient>) {
  const { data } = await supabase
    .from('faqs')
    .select('*')
    .eq('is_active', true)
    .order('sort_order', { ascending: true });

  return data ?? [];
}
