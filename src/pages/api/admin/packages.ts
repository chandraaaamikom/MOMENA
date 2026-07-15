import type { APIRoute } from 'astro';
import { assertAdmin, getFormBoolean, getFormNumber, getFormString } from '../../../lib/admin-api';
import { parseFeaturesInput, slugify } from '../../../lib/utils';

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
    const name = getFormString(formData, 'name');
    const slug = getFormString(formData, 'slug') || slugify(name);
    const payload = {
      name,
      slug,
      description: getFormString(formData, 'description'),
      price: getFormNumber(formData, 'price'),
      features: parseFeaturesInput(getFormString(formData, 'features')),
      is_popular: getFormBoolean(formData, 'is_popular'),
      is_active: getFormBoolean(formData, 'is_active'),
    };

    if (action === 'create') {
      const { error } = await supabase.from('packages').insert(payload);
      if (error) return redirect(`/admin/packages/create?error=${encodeURIComponent(error.message)}`);
      return redirect('/admin/packages?success=created');
    }

    const id = getFormString(formData, 'id');
    const { error } = await supabase.from('packages').update(payload).eq('id', id);
    if (error) return redirect(`/admin/packages/${id}/edit?error=${encodeURIComponent(error.message)}`);
    return redirect('/admin/packages?success=updated');
  }

  if (action === 'delete') {
    const id = getFormString(formData, 'id');
    const { error } = await supabase.from('packages').delete().eq('id', id);
    if (error) return redirect(`/admin/packages?error=${encodeURIComponent(error.message)}`);
    return redirect('/admin/packages?success=deleted');
  }

  return redirect('/admin/packages');
};
