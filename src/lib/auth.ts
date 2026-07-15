import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '../types/database';

export async function getSessionUser(supabase: SupabaseClient<Database>) {
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return null;
  }

  return user;
}

export async function requireAdmin(supabase: SupabaseClient<Database>) {
  const user = await getSessionUser(supabase);

  if (!user) {
    return { user: null, profile: null, error: 'Unauthorized' as const };
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .maybeSingle();

  if (!profile || profile.role !== 'admin') {
    return { user, profile: null, error: 'Forbidden' as const };
  }

  return { user, profile, error: null };
}

export async function signInWithEmail(
  supabase: SupabaseClient<Database>,
  email: string,
  password: string,
) {
  return supabase.auth.signInWithPassword({ email, password });
}

export async function signOut(supabase: SupabaseClient<Database>) {
  return supabase.auth.signOut();
}
