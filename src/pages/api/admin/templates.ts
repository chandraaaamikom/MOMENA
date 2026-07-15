import type { APIRoute } from 'astro';
import { assertAdmin, getFormBoolean, getFormNumber, getFormString } from '../../../lib/admin-api';
import { slugify } from '../../../lib/utils';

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
    const title = getFormString(formData, 'title');
    const slug = getFormString(formData, 'slug') || slugify(title);
    const payload = {
      title,
      slug,
      description: getFormString(formData, 'description'),
      category: getFormString(formData, 'category') || 'classic',
      thumbnail_url: getFormString(formData, 'thumbnail_url'),
      preview_url: getFormString(formData, 'preview_url'),
      price_start: getFormNumber(formData, 'price_start'),
      is_featured: getFormBoolean(formData, 'is_featured'),
      is_active: getFormBoolean(formData, 'is_active'),
    };

    if (action === 'create') {
      const { error } = await supabase.from('templates').insert(payload);
      if (error) return redirect(`/admin/templates/create?error=${encodeURIComponent(error.message)}`);
      return redirect('/admin/templates?success=created');
    }

    const id = getFormString(formData, 'id');
    const { error } = await supabase.from('templates').update(payload).eq('id', id);
    if (error) return redirect(`/admin/templates/${id}/edit?error=${encodeURIComponent(error.message)}`);
    return redirect('/admin/templates?success=updated');
  }

  if (action === 'delete') {
    const id = getFormString(formData, 'id');
    const { error } = await supabase.from('templates').delete().eq('id', id);
    if (error) return redirect(`/admin/templates?error=${encodeURIComponent(error.message)}`);
    return redirect('/admin/templates?success=deleted');
  }

  return redirect('/admin/templates');
};
