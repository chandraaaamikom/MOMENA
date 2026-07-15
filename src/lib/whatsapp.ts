import type { Package, Template } from '../types/database';
import { formatCurrency } from './utils';

interface BuildMessageOptions {
  template?: Pick<Template, 'title'> | null;
  pkg?: Pick<Package, 'name' | 'price'> | null;
  defaultMessage?: string;
}

export function buildWhatsAppMessage({
  template,
  pkg,
  defaultMessage,
}: BuildMessageOptions): string {
  if (!template && !pkg) {
    return defaultMessage ?? 'Halo MOMENA, saya tertarik membuat website couple. Boleh saya konsultasi?';
  }

  const lines = ['Halo MOMENA, saya tertarik membuat website couple.'];

  if (template) {
    lines.push(`Template: ${template.title}`);
  }

  if (pkg) {
    lines.push(`Paket: ${pkg.name}`);
    lines.push(`Harga: ${formatCurrency(pkg.price)}`);
  }

  lines.push('Boleh saya konsultasi?');

  return lines.join('\n');
}

export function normalizePhoneNumber(phone: string): string {
  return phone.replace(/\D/g, '');
}

export function buildWhatsAppUrl(phone: string, message: string): string {
  const normalized = normalizePhoneNumber(phone);
  return `https://wa.me/${normalized}?text=${encodeURIComponent(message)}`;
}

export function buildWhatsAppRedirectPath(
  templateId?: string | null,
  packageId?: string | null,
  source = 'landing_page',
): string {
  const params = new URLSearchParams();
  if (templateId) params.set('template_id', templateId);
  if (packageId) params.set('package_id', packageId);
  params.set('source', source);
  return `/api/whatsapp?${params.toString()}`;
}
