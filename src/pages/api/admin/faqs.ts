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
      question: getFormString(formData, 'question'),
      answer: getFormString(formData, 'answer'),
      sort_order: getFormNumber(formData, 'sort_order'),
      is_active: getFormBoolean(formData, 'is_active'),
    };

    if (action === 'create') {
      const { error } = await supabase.from('faqs').insert(payload);
      if (error) return redirect(`/admin/faqs/create?error=${encodeURIComponent(error.message)}`);
      return redirect('/admin/faqs?success=created');
    }

    const id = getFormString(formData, 'id');
    const { error } = await supabase.from('faqs').update(payload).eq('id', id);
    if (error) return redirect(`/admin/faqs/${id}/edit?error=${encodeURIComponent(error.message)}`);
    return redirect('/admin/faqs?success=updated');
  }

  if (action === 'delete') {
    const id = getFormString(formData, 'id');
    const { error } = await supabase.from('faqs').delete().eq('id', id);
    if (error) return redirect(`/admin/faqs?error=${encodeURIComponent(error.message)}`);
    return redirect('/admin/faqs?success=deleted');
  }

  return redirect('/admin/faqs');
};
