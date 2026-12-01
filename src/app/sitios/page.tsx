import Link from 'next/link';
import { getDivingCatalog } from '@/lib/diving-catalog';
import { SiteCard } from '../components/SiteCard';

export const metadata = { title: 'Sitios de buceo | Dive Vzla' };

export default async function SitesPage() {
  const { sites, destinations } = await getDivingCatalog();
  return (
    <main className="mx-auto max-w-7xl space-y-7 px-5 py-12">
      <Link href="/#sitios-de-buceo" className="text-blue-700 underline">Volver a la portada</Link>
      <h1 className="text-3xl font-bold sm:text-4xl">Todos los sitios de buceo</h1>
      {(['venezuela', 'internacional'] as const).map(group => {
        const entries = sites.flatMap(site => {
          const destination = destinations.find(item => item.slug === site.destination && item.group === group);
          return destination ? [{ site, destination }] : [];
        });
        if (!entries.length) return null;
        return (
          <section key={group} className="space-y-4">
            <h2 className="text-2xl font-bold">{group === 'venezuela' ? 'Venezuela' : 'Internacionales'}</h2>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {entries.map(({ site, destination }) => <SiteCard key={site.slug} site={site} destination={destination} />)}
            </div>
          </section>
        );
      })}
      {!sites.length && <p>Todavía no hay sitios publicados.</p>}
    </main>
  );
}
