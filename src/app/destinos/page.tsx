import Link from 'next/link';
import { getDivingCatalog } from '@/lib/diving-catalog';
import { CatalogCard } from '../components/CatalogCard';
import { CatalogMap } from '../components/CatalogMap';
import { PageBanner } from '../components/PageBanner';

export const metadata = { title: 'Destinos de buceo | Dive Vzla' };

export default async function DestinationsPage() {
  const { destinations } = await getDivingCatalog();
  return (
    <main className="min-h-screen bg-slate-50">
      <PageBanner title="Destinos de buceo" subtitle="Consulta la temporada, el nivel y los sitios de inmersión de cada destino." image="/images/catalog/los-roques.jpg" back={{ href: '/#destinos', label: 'Portada' }}>
        <div className="flex flex-wrap gap-3">
          <Link href="#nacionales" className="rounded-md bg-yellow-400 px-4 py-2 font-semibold text-slate-950">Nacionales</Link>
          <Link href="#internacionales" className="rounded-md border border-white/60 px-4 py-2 font-semibold text-white">Internacionales</Link>
        </div>
      </PageBanner>
      <div className="mx-auto max-w-7xl space-y-12 px-5 py-10 sm:px-9">
        <CatalogMap places={destinations} />
        {(['venezuela', 'internacional'] as const).map(group => {
          const entries = destinations.filter(item => item.group === group);
          if (!entries.length) return null;
          return (
            <section key={group} id={group === 'venezuela' ? 'nacionales' : 'internacionales'} className="scroll-mt-5 space-y-5">
              <h2 className="text-3xl font-bold">{group === 'venezuela' ? 'Destinos nacionales' : 'Destinos internacionales'}</h2>
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {entries.map(destination => <CatalogCard key={destination.slug} destination={destination} />)}
              </div>
            </section>
          );
        })}
        {!destinations.length && <p>Pronto encontrarás destinos aquí.</p>}
      </div>
    </main>
  );
}
