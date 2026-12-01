import Link from 'next/link';
import { getDivingCatalog } from '@/lib/diving-catalog';
import { CatalogMap } from '../components/CatalogMap';
import { PageBanner } from '../components/PageBanner';
import { SiteCard } from '../components/SiteCard';

export const metadata = { title: 'Sitios de buceo | Dive Vzla' };

export default async function SitesPage() {
  const { sites, destinations } = await getDivingCatalog();
  return (
    <main className="min-h-screen bg-slate-50">
      <PageBanner title="Sitios de buceo" subtitle="Encuentra puntos de inmersión en Venezuela y en otros destinos. Elige un sitio para ver su ubicación y galería." image="/images/catalog/buceo.jpg" back={{ href: '/#sitios-de-buceo', label: 'Portada' }}>
        <Link href="/destinos" className="inline-block rounded-md bg-yellow-400 px-4 py-2 font-semibold text-slate-950">Explorar destinos</Link>
      </PageBanner>
      <div className="mx-auto max-w-7xl space-y-10 px-5 py-10 sm:px-9">
        <CatalogMap places={sites} />
        {(['venezuela', 'internacional'] as const).map(group => {
          const entries = sites.flatMap(site => {
            const destination = destinations.find(item => item.slug === site.destination && item.group === group);
            return destination ? [{ site, destination }] : [];
          });
          if (!entries.length) return null;
          return (
            <section key={group} className="space-y-5">
              <h2 className="text-3xl font-bold">{group === 'venezuela' ? 'Sitios en Venezuela' : 'Sitios internacionales'}</h2>
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {entries.map(({ site, destination }) => <SiteCard key={site.slug} site={site} destination={destination} />)}
              </div>
            </section>
          );
        })}
        {!sites.length && <p>Todavía no hay sitios publicados.</p>}
      </div>
    </main>
  );
}
