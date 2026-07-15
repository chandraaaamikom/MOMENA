import type { APIRoute } from 'astro';
import { assertAdmin, getFormString } from '../../../lib/admin-api';

export const POST: APIRoute = async ({ request, locals, redirect }) => {
  try {
    await assertAdmin(locals.supabase);
  } catch (response) {
    return response as Response;
  }

  const formData = await request.formData();
  const supabase = locals.supabase;

  const sectionKey = getFormString(formData, 'section_key');
  const payload = {
    title: getFormString(formData, 'title'),
    subtitle: getFormString(formData, 'subtitle'),
    content: getFormString(formData, 'content'),
    image_url: getFormString(formData, 'image_url'),
    metadata: JSON.parse(getFormString(formData, 'metadata') || '{}'),
  };

  const { error } = await supabase
    .from('landing_content')
    .update(payload)
    .eq('section_key', sectionKey);

  if (error) {
    return redirect(`/admin/content?error=${encodeURIComponent(error.message)}`);
  }

  return redirect('/admin/content?success=updated');
};
