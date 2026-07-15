import type { APIRoute } from 'astro';
import { assertAdmin, getFormBoolean, getFormString } from '../../../lib/admin-api';

export const POST: APIRoute = async ({ request, locals, redirect }) => {
  try {
    await assertAdmin(locals.supabase);
  } catch (response) {
    return response as Response;
  }

  const formData = await request.formData();
  const action = getFormString(formData, 'action');
  const supabase = locals.supabase;

  if (action === 'create' || action === 'update') {
    const payload = {
      title: getFormString(formData, 'title'),
      client_name: getFormString(formData, 'client_name'),
      description: getFormString(formData, 'description'),
      image_url: getFormString(formData, 'image_url'),
      website_url: getFormString(formData, 'website_url'),
      is_active: getFormBoolean(formData, 'is_active'),
    };

    if (action === 'create') {
      const { error } = await supabase.from('portfolios').insert(payload);
      if (error) return redirect(`/admin/portfolios/create?error=${encodeURIComponent(error.message)}`);
      return redirect('/admin/portfolios?success=created');
    }

    const id = getFormString(formData, 'id');
    const { error } = await supabase.from('portfolios').update(payload).eq('id', id);
    if (error) return redirect(`/admin/portfolios/${id}/edit?error=${encodeURIComponent(error.message)}`);
    return redirect('/admin/portfolios?success=updated');
  }

  if (action === 'delete') {
    const id = getFormString(formData, 'id');
    const { error } = await supabase.from('portfolios').delete().eq('id', id);
    if (error) return redirect(`/admin/portfolios?error=${encodeURIComponent(error.message)}`);
    return redirect('/admin/portfolios?success=deleted');
  }

  return redirect('/admin/portfolios');
};
