import type { APIRoute } from 'astro';
import { signOut } from '../../../lib/auth';

export const POST: APIRoute = async ({ locals, redirect }) => {
  await signOut(locals.supabase);
  return redirect('/admin/login');
};
