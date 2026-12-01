import Link from 'next/link';
import type { Destination } from '@/lib/diving-catalog';
import { CatalogCard } from './CatalogCard';
import { CatalogCarousel } from './CatalogCarousel';

export function DestinationsSection({ destinations }: { destinations: Destination[] }) {
  return (
    <section id="destinos" className="scroll-mt-20 bg-slate-50 py-16">
      <div className="mx-auto max-w-7xl space-y-16 px-5 sm:px-9">
        {(['venezuela', 'internacional'] as const).map(group => {
          const entries = destinations.filter(destination => destination.group === group);
          if (!entries.length) return null;
          const title = group === 'venezuela' ? 'Destinos nacionales' : 'Destinos internacionales';
          return (
            <section key={group} className="space-y-6">
              <div className="text-center">
                <h2 className="text-3xl font-bold text-slate-900 sm:text-4xl">{title}</h2>
                <p className="mt-3 text-slate-600">{group === 'venezuela' ? 'Explora el litoral y las islas de Venezuela.' : 'Descubre arrecifes, pecios e islas en otros mares.'}</p>
              </div>
              <CatalogCarousel label={title} cards>{entries.map(destination => <CatalogCard key={destination.slug} destination={destination} />)}</CatalogCarousel>
            </section>
          );
        })}
        <div className="text-center"><Link href="/destinos" className="rounded-md bg-blue-700 px-5 py-3 font-semibold text-white">Ver todos los destinos</Link></div>
      </div>
    </section>
  );
}
