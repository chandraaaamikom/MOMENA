import type { APIRoute } from 'astro';
import { assertAdmin, getFormString } from '../../../lib/admin-api';
import type { LeadStatus } from '../../../types/database';

export const POST: APIRoute = async ({ request, locals, redirect }) => {
  try {
    await assertAdmin(locals.supabase);
  } catch (response) {
    return response as Response;
  }

  const formData = await request.formData();
  const action = getFormString(formData, 'action');
  const supabase = locals.supabase;
  const id = getFormString(formData, 'id');

  if (action === 'update_status') {
    const status = getFormString(formData, 'status') as LeadStatus;
    const { error } = await supabase.from('leads').update({ status }).eq('id', id);
    if (error) return redirect(`/admin/leads/${id}?error=${encodeURIComponent(error.message)}`);
    return redirect(`/admin/leads/${id}?success=updated`);
  }

  if (action === 'delete') {
    const { error } = await supabase.from('leads').delete().eq('id', id);
    if (error) return redirect('/admin/leads?error=' + encodeURIComponent(error.message));
    return redirect('/admin/leads?success=deleted');
  }

  return redirect('/admin/leads');
};
