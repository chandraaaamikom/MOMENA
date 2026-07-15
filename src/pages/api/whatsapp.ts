import type { APIRoute } from 'astro';
import { buildWhatsAppMessage, buildWhatsAppUrl } from '../../lib/whatsapp';
import { getWhatsAppSettings } from '../../lib/supabase';

export const GET: APIRoute = async ({ url, locals, redirect }) => {
  const supabase = locals.supabase;
  const templateId = url.searchParams.get('template_id');
  const packageId = url.searchParams.get('package_id');
  const source = url.searchParams.get('source') ?? 'landing_page';

  const settings = await getWhatsAppSettings(supabase);

  if (!settings) {
    return new Response('WhatsApp settings not configured', { status: 500 });
  }

  let template = null;
  let pkg = null;

  if (templateId) {
    const { data } = await supabase.from('templates').select('id, title, slug').eq('id', templateId).maybeSingle();
    template = data;
  }

  if (packageId) {
    const { data } = await supabase.from('packages').select('id, name, slug, price').eq('id', packageId).maybeSingle();
    pkg = data;
  }

  const message = buildWhatsAppMessage({
    template,
    pkg,
    defaultMessage: settings.default_message,
  });

  const { error } = await supabase.from('leads').insert({
    template_id: templateId,
    package_id: packageId,
    message,
    source,
    status: 'new',
  });

  if (error) {
    console.error('Failed to save lead:', error.message);
  }

  const whatsappUrl = buildWhatsAppUrl(settings.admin_phone, message);
  return redirect(whatsappUrl);
};
