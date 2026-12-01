import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CalendarDays, Compass, Eye, MapPin, Thermometer, Waves } from 'lucide-react';
import { getDivingCatalog } from '@/lib/diving-catalog';
import { getDirectory } from '@/lib/dive-directory';
import { OpenStreetMap } from '../../components/OpenStreetMap';
import { PageBanner } from '../../components/PageBanner';
import { SiteCard } from '../../components/SiteCard';

const facts = [
  ['season', 'Mejor época', CalendarDays],
  ['level', 'Nivel de experiencia', Compass],
  ['depth', 'Profundidad', Waves],
  ['visibility', 'Visibilidad', Eye],
  ['temperature', 'Temperatura', Thermometer],
  ['environment', 'Entorno', MapPin],
] as const;

export default async function DestinationPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { destinations, sites } = await getDivingCatalog();
  const destination = destinations.find(entry => entry.slug === slug);
  if (!destination) notFound();
  const localSites = sites.filter(site => site.destination === slug);
  const hasProviders = destination.group === 'venezuela' && (await getDirectory()).some(provider => provider.destinationSlug === slug);
  return (
    <main className="min-h-screen bg-slate-50">
      <PageBanner title={destination.name} subtitle={destination.region} image={destination.imagePath || '/images/catalog/buceo.jpg'} back={{ href: '/destinos', label: 'Todos los destinos' }}>
        <div className="flex flex-wrap gap-3">
          <a href="#ubicacion" className="rounded-md bg-yellow-400 px-4 py-2 font-semibold text-slate-950">Ver en el mapa</a>
          {hasProviders && <Link href={`/directorio?destino=${slug}`} className="rounded-md border border-white/50 px-4 py-2 font-semibold text-white">Ver aliados</Link>}
        </div>
      </PageBanner>
      <div className="mx-auto max-w-7xl space-y-10 px-5 py-9 sm:px-9">
        {destination.imageCredit && <p className="text-right text-xs text-slate-500">{destination.imageSource ? <a className="underline" href={destination.imageSource}>{destination.imageCredit}</a> : destination.imageCredit}</p>}
        <div className="grid gap-7 lg:grid-cols-[1fr_1.1fr]">
          <section className="space-y-5">
            <h2 className="text-3xl font-bold">Bucear en este destino</h2>
            <p className="leading-relaxed text-slate-700">{destination.description}</p>
            <dl className="grid grid-cols-2 gap-3">
              {facts.map(([key, label, Icon]) => (
                <div key={key} className="rounded-xl border bg-white p-3 sm:p-4">
                  <dt className="flex items-center gap-2 text-sm font-semibold"><Icon size={16} className="shrink-0 text-blue-700" />{label}</dt>
                  <dd className="mt-2 text-sm text-slate-600">{destination[key]}</dd>
                </div>
              ))}
            </dl>
          </section>
          <section id="ubicacion" className="scroll-mt-5 space-y-4">
            <h2 className="text-2xl font-bold">Ubicación de referencia</h2>
            <OpenStreetMap place={destination} radius={0.12} />
            <a className="text-sm font-medium text-blue-700 underline" href={destination.coordinateSource}>Fuente de coordenadas</a>
          </section>
        </div>
        <section className="space-y-5 border-t pt-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-3xl font-bold">Sitios de buceo</h2>
            <Link href="/sitios" className="font-medium text-blue-700 underline">Ver todos los sitios</Link>
          </div>
          {localSites.length ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{localSites.map(site => <SiteCard key={site.slug} site={site} destination={destination} />)}</div>
          ) : <p className="text-slate-600">Todavía no hay puntos de inmersión verificados en este destino.</p>}
        </section>
      </div>
    </main>
  );
}
