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

type StrapiList<T> = {
  data: T[];
  meta: { pagination: { pageCount: number } };
};

async function getPublished<T>(collection: string, params: Record<string, string> = {}) {
  const entries: T[] = [];
  for (let page = 1; ; page++) {
    const url = new URL(`/api/${collection}`, strapiUrl);
    url.search = new URLSearchParams({ status: 'published', 'pagination[page]': String(page), ...params }).toString();
    const response = await fetch(url, {
      headers: strapiToken ? { Authorization: `Bearer ${strapiToken}` } : {},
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
  if (!strapiUrl) return {
    destinations: initialCatalog.destinations,
    sites: initialCatalog.sites.map(site => ({ ...site, gallery: siteGalleries[site.slug] })),
  };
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
    imagePath: image ? new URL(image.url, strapiUrl).toString() : destination.imagePath,
  }));
  const published = new Set(destinations.map(({ slug }) => slug));
  const sites = records.flatMap(({ destination, ...site }) =>
    destination && published.has(destination.slug) ? [{
      ...site,
      destination: destination.slug,
      gallery: site.gallery?.length
        ? site.gallery.map(photo => ({ ...photo, url: new URL(photo.url, strapiUrl).toString() }))
        : siteGalleries[site.slug],
    }] : [],
  );
  return { destinations, sites };
}

export function mapLink({ latitude, longitude }: { latitude: number; longitude: number }) {
  return `https://www.openstreetmap.org/?mlat=${latitude}&mlon=${longitude}#map=13/${latitude}/${longitude}`;
}
