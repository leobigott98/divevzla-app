import 'server-only';
import initialCatalog from '@/data/diving-catalog.json';
import initialGalleries from '@/data/site-galleries.json';

export type Destination = (typeof initialCatalog.destinations)[number] & {
  imagePath?: string;
  imageCredit?: string;
  imageSource?: string;
};
type SitePhoto = { url: string; alternativeText?: string; caption?: string; source?: string };
export type DiveSite = (typeof initialCatalog.sites)[number] & { description?: string; gallery?: SitePhoto[] };
export type DivingCatalog = { destinations: Destination[]; sites: DiveSite[] };
const siteGalleries: Record<string, SitePhoto[]> = initialGalleries;

const strapiUrl = process.env.STRAPI_URL;
const strapiToken = process.env.STRAPI_CATALOG_TOKEN;

export function isLocalStrapi(base: string) {
  try {
    return ['127.0.0.1', 'localhost', '[::1]'].includes(new URL(base).hostname);
  } catch {
    return false;
  }
}

type StrapiList<T> = {
  data: T[];
  meta: { pagination: { pageCount: number } };
};

export async function getPublished<T>(collection: string, params: Record<string, string> = {}, token = strapiToken) {
  const entries: T[] = [];
  for (let page = 1; ; page++) {
    const url = new URL(`/api/${collection}`, strapiUrl);
    url.search = new URLSearchParams({ status: 'published', 'pagination[page]': String(page), ...params }).toString();
    const response = await fetch(url, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      next: { revalidate: 60 },
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) throw new Error(`Strapi ${collection}: HTTP ${response.status}`);
    const { data, meta } = await response.json() as StrapiList<T>;
    entries.push(...data);
    if (page >= meta.pagination.pageCount) return entries;
  }
}

export async function getDivingCatalog(): Promise<DivingCatalog> {
  if (strapiUrl) {
    try {
      return await getStrapiCatalog(strapiUrl);
    } catch (error) {
      if (!isLocalStrapi(strapiUrl)) throw error;
      console.warn('No pudimos cargar el catálogo de Strapi.', error instanceof Error ? error.message : error);
    }
  }
  return {
    destinations: initialCatalog.destinations,
    sites: initialCatalog.sites.map(site => ({ ...site, gallery: siteGalleries[site.slug] })),
  };
}

async function getStrapiCatalog(base: string): Promise<DivingCatalog> {
  const [destinationRecords, records] = await Promise.all([
    getPublished<Destination & { image: { url: string } | null }>('dive-destinations', {
      'populate[image][fields][0]': 'url',
      sort: 'name:asc',
    }),
    getPublished<Omit<DiveSite, 'destination'> & { destination: { slug: string } | null }>(
      'dive-sites', { 'populate[destination][fields][0]': 'slug', 'populate[gallery]': 'true', sort: 'name:asc' },
    ),
  ]);
  const destinations = destinationRecords.map(({ image, ...destination }) => ({
    ...destination,
    imagePath: image ? new URL(image.url, base).toString() : destination.imagePath,
  }));
  const published = new Set(destinations.map(({ slug }) => slug));
  const sites = records.flatMap(({ destination, ...site }) =>
    destination && published.has(destination.slug) ? [{
      ...site,
      destination: destination.slug,
      gallery: site.gallery?.length
        ? site.gallery.map(photo => ({ ...photo, url: new URL(photo.url, base).toString() }))
        : siteGalleries[site.slug],
    }] : [],
  );
  return { destinations, sites };
}
