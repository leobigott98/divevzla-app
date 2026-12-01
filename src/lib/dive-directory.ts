import 'server-only';
import providers from '@/data/dive-directory.json';
import { getPublished } from './diving-catalog';

export type Provider = {
  slug: string;
  name: string;
  location?: string;
  specialty: string;
  instagram?: string;
  phone?: string;
  email?: string;
  logoPath?: string;
  destinationSlug?: string;
};

export async function getDirectory(): Promise<Provider[]> {
  const base = process.env.STRAPI_URL;
  const token = process.env.STRAPI_DIRECTORY_TOKEN;
  if (!base || !token) return providers;
  const entries = await getPublished<Provider & { logo?: { url: string } | null }>('dive-providers', {
    sort: 'name:asc',
    'populate[logo][fields][0]': 'url',
  }, token);
  return entries.map(({ logo, ...provider }) => ({
    ...provider,
    logoPath: logo ? new URL(logo.url, base).toString() : provider.logoPath,
  }));
}

export function providerContacts(provider: Provider) {
  const instagram = provider.instagram && /^https:\/\/(?:www\.)?instagram\.com\/[a-z0-9_.]+\/?$/i.test(provider.instagram) ? provider.instagram : null;
  const phone = provider.phone && /^\+[0-9]{8,16}$/.test(provider.phone) ? provider.phone : null;
  const email = provider.email && /^[^\s@:?&#]+@[^\s@:?&#]+\.[a-z]{2,}$/i.test(provider.email) ? provider.email : null;
  return { instagram, phone, email };
}
