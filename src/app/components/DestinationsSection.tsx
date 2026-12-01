import Link from 'next/link';
import type { Destination } from '@/lib/diving-catalog';

export function DestinationsSection({ destinations }: { destinations: Destination[] }) {
  return (
    <section id="destinos" className="scroll-mt-20 bg-slate-50 py-16">
      <div className="mx-auto max-w-7xl space-y-12 px-4 sm:px-6 lg:px-8">
        {(['venezuela', 'internacional'] as const).map(group => {
          const entries = destinations.filter(destination => destination.group === group);
          if (!entries.length) return null;
          return (
            <div key={group}>
              <h2 className="mb-6 text-3xl font-bold text-slate-900">
                {group === 'venezuela' ? 'Destinos en Venezuela' : 'Destinos internacionales'}
              </h2>
              <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {entries.map(destination => (
                  <li key={destination.slug} className="overflow-hidden rounded-xl border bg-white">
                    {/* Catalog photos can be stored locally or served from the editorial media host. */}
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={destination.imagePath || '/images/catalog/arrecife.jpg'} alt={destination.imagePath ? destination.name : ''} loading="lazy" className="h-44 w-full object-cover" />
                    <div className="space-y-3 p-5">
                      <h3 className="text-xl font-semibold"><Link href={`/destinos/${destination.slug}`} className="hover:underline">{destination.name}</Link></h3>
                      <p className="text-sm text-slate-600">{destination.region}</p>
                      <p className="line-clamp-3 text-sm text-slate-700">{destination.description}</p>
                      <Link href={`/destinos/${destination.slug}`} className="inline-block font-medium text-blue-700 underline" aria-label={`Ver detalles de ${destination.name}`}>Ver detalles</Link>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </section>
  );
}
