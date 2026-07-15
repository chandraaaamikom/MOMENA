import type { APIRoute } from 'astro';
import { signInWithEmail } from '../../../lib/auth';

export const POST: APIRoute = async ({ request, locals, redirect }) => {
  const formData = await request.formData();
  const email = String(formData.get('email') ?? '').trim();
  const password = String(formData.get('password') ?? '');

  if (!email || !password) {
    return redirect('/admin/login?error=missing_fields');
  }

  const { error } = await signInWithEmail(locals.supabase, email, password);

  if (error) {
    return redirect('/admin/login?error=invalid_credentials');
  }

  return redirect('/admin/dashboard');
};
