import type { APIRoute } from 'astro';
import { assertAdmin, getFormBoolean, getFormString } from '../../../lib/admin-api';

export const POST: APIRoute = async ({ request, locals, redirect }) => {
  try {
    await assertAdmin(locals.supabase);
  } catch (response) {
    return response as Response;
  }

  const formData = await request.formData();
  const supabase = locals.supabase;

  const id = getFormString(formData, 'id');
  const payload = {
    admin_phone: getFormString(formData, 'admin_phone'),
    default_message: getFormString(formData, 'default_message'),
    is_active: getFormBoolean(formData, 'is_active'),
  };

  const { error } = await supabase.from('whatsapp_settings').update(payload).eq('id', id);

  if (error) {
    return redirect(`/admin/settings/whatsapp?error=${encodeURIComponent(error.message)}`);
  }

  return redirect('/admin/settings/whatsapp?success=updated');
};
