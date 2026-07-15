import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '../types/database';
import { requireAdmin } from './auth';

export async function assertAdmin(supabase: SupabaseClient<Database>) {
  const result = await requireAdmin(supabase);
  if (result.error) {
    throw new Response(result.error === 'Unauthorized' ? 'Unauthorized' : 'Forbidden', {
      status: result.error === 'Unauthorized' ? 401 : 403,
    });
  }
  return result;
}

export function getFormBoolean(formData: FormData, key: string): boolean {
  return formData.get(key) === 'on' || formData.get(key) === 'true';
}

export function getFormString(formData: FormData, key: string): string {
  return String(formData.get(key) ?? '').trim();
}

export function getFormNumber(formData: FormData, key: string): number {
  return Number(formData.get(key) ?? 0);
}
