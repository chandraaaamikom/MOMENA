import type { APIRoute } from 'astro';
import { assertAdmin, getFormBoolean, getFormNumber, getFormString } from '../../../lib/admin-api';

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
      client_name: getFormString(formData, 'client_name'),
      role: getFormString(formData, 'role'),
      message: getFormString(formData, 'message'),
      rating: getFormNumber(formData, 'rating') || 5,
      image_url: getFormString(formData, 'image_url'),
      is_active: getFormBoolean(formData, 'is_active'),
    };

    if (action === 'create') {
      const { error } = await supabase.from('testimonials').insert(payload);
      if (error) return redirect(`/admin/testimonials/create?error=${encodeURIComponent(error.message)}`);
      return redirect('/admin/testimonials?success=created');
    }

    const id = getFormString(formData, 'id');
    const { error } = await supabase.from('testimonials').update(payload).eq('id', id);
    if (error) return redirect(`/admin/testimonials/${id}/edit?error=${encodeURIComponent(error.message)}`);
    return redirect('/admin/testimonials?success=updated');
  }

  if (action === 'delete') {
    const id = getFormString(formData, 'id');
    const { error } = await supabase.from('testimonials').delete().eq('id', id);
    if (error) return redirect(`/admin/testimonials?error=${encodeURIComponent(error.message)}`);
    return redirect('/admin/testimonials?success=deleted');
  }

  return redirect('/admin/testimonials');
};
