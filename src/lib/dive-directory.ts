import 'server-only';
import providers from '@/data/dive-directory.json';
import { cache } from 'react';
import { httpsUrl, type ContactChannel } from './business';
import { getPublished, isLocalStrapi } from './diving-catalog';
import { getPublicDatabase } from './supabase/business';

export type Provider = {
  slug: string;
  name: string;
  location?: string;
  specialty: string;
  instagram?: string;
  phone?: string;
  email?: string;
  whatsapp?: string;
  website?: string;
  kind?: 'dive_center' | 'shop';
  logoPath?: string;
  destinationSlug?: string;
};

export const getBaseDirectory = cache(async (): Promise<Provider[]> => {
  const base = process.env.STRAPI_URL;
  const token = process.env.STRAPI_DIRECTORY_TOKEN;
  if (!base || !token) return providers;
  try {
    const entries = await getPublished<Provider & { logo?: { url: string } | null }>('dive-providers', {
      sort: 'name:asc',
      'populate[logo][fields][0]': 'url',
    }, token);
    return entries.map(({ logo, ...provider }) => ({
      ...provider,
      logoPath: logo ? new URL(logo.url, base).toString() : provider.logoPath,
    }));
  } catch (error) {
    console.warn('No pudimos cargar el directorio de Strapi.', error instanceof Error ? error.message : error);
    // Keep local previews usable without reviving unpublished editorial listings on a remote CMS.
    return isLocalStrapi(base) ? providers : [];
  }
});

export const getDirectory = cache(async (): Promise<Provider[]> => {
  const database = getPublicDatabase();
  const [base, { data }] = await Promise.all([
    getBaseDirectory(),
    database ? database.rpc('published_partner_directory') : Promise.resolve({ data: null }),
  ]);
  const merged = new Map(base.map(provider => [provider.slug, provider]));
  for (const entry of data ?? []) {
    merged.set(entry.slug, {
      slug: entry.slug, name: entry.name, specialty: entry.specialty, kind: entry.kind,
      location: entry.location || undefined, logoPath: httpsUrl(entry.logo_path) ?? undefined,
      instagram: entry.instagram, phone: entry.phone, whatsapp: entry.whatsapp,
      email: entry.email, website: entry.website, destinationSlug: entry.destination_slug,
    });
  }
  return [...merged.values()].sort((a, b) => a.name.localeCompare(b.name, 'es'));
});

export function providerContacts(provider: Provider) {
  const instagram = provider.instagram && /^https:\/\/(?:www\.)?instagram\.com\/[a-z0-9_.]+\/?$/i.test(provider.instagram) ? provider.instagram : null;
  const phone = provider.phone && /^\+[0-9]{8,16}$/.test(provider.phone) ? provider.phone : null;
  const email = provider.email && /^[^\s@:?&#]+@[^\s@:?&#]+\.[a-z]{2,}$/i.test(provider.email) ? provider.email : null;
  const whatsapp = provider.whatsapp && /^\+[0-9]{8,16}$/.test(provider.whatsapp) ? provider.whatsapp : null;
  return { instagram, phone, email, whatsapp, website: httpsUrl(provider.website) };
}

export function contactHref(provider: Provider, channel: ContactChannel) {
  const value = providerContacts(provider)[channel];
  if (!value) return null;
  switch (channel) {
    case 'phone': return 'tel:' + value;
    case 'email': return 'mailto:' + value;
    case 'whatsapp': return 'https://wa.me/' + value.slice(1);
    default: return value;
  }
}
