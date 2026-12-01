import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getDivingCatalog, mapLink } from '@/lib/diving-catalog';

const facts = {
  region: 'Región',
  season: 'Mejor época',
  level: 'Nivel de experiencia',
  depth: 'Profundidad',
  visibility: 'Visibilidad',
  temperature: 'Temperatura',
  environment: 'Entorno',
} as const;

export default async function DestinationPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { destinations, sites } = await getDivingCatalog();
  const destination = destinations.find(entry => entry.slug === slug);
  if (!destination) notFound();
  const localSites = sites.filter(site => site.destination === slug);

  return (
    <main className="mx-auto max-w-4xl space-y-7 px-5 py-12">
      <Link href="/#destinos" className="font-medium text-blue-700 underline">Volver a destinos</Link>
      <h1 className="text-3xl font-bold sm:text-4xl">{destination.name}</h1>
      <figure>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={destination.imagePath || '/images/catalog/buceo.jpg'} alt={destination.imagePath ? destination.name : ''} className="max-h-80 w-full rounded-xl object-cover" />
        {destination.imagePath ? (
          destination.imageCredit && <figcaption className="mt-2 text-sm">{destination.imageSource ? <a className="underline" href={destination.imageSource}>{destination.imageCredit}</a> : destination.imageCredit}</figcaption>
        ) : (
          <figcaption className="mt-2 text-sm">Foto ilustrativa de buceo. <a className="underline" href="https://commons.wikimedia.org/wiki/File:NOAA_scuba_diver_surveying_bleached_corals.jpg">NOAA, CC0</a>.</figcaption>
        )}
      </figure>
      <p className="leading-relaxed">{destination.description}</p>
      <dl className="grid gap-4 rounded-xl bg-slate-100 p-5 sm:grid-cols-2">
        {Object.entries(facts).map(([key, label]) => (
          <div key={key}>
            <dt className="font-semibold">{label}</dt>
            <dd>{destination[key as keyof typeof facts]}</dd>
          </div>
        ))}
      </dl>
      <div className="space-y-2">
        <a className="font-medium text-blue-700 underline" href={mapLink(destination)}>Ver ubicación de referencia en OpenStreetMap</a>
        <p className="text-sm text-slate-600">Este marcador indica la zona del destino. <a className="underline" href={destination.coordinateSource}>Fuente de coordenadas</a>.</p>
      </div>
      <section className="space-y-3">
        <h2 className="text-2xl font-bold">Sitios de buceo</h2>
        {localSites.length ? (
          <ul className="space-y-2">
            {localSites.map(site => (
              <li key={site.slug}>
                <Link href={`/sitios/${site.slug}`} className="font-medium text-blue-700 underline">{site.name}</Link>
                {' · '}<a href={site.coordinateSource} className="text-sm text-slate-600 underline">Fuente de coordenadas</a>
              </li>
            ))}
          </ul>
        ) : <p className="text-slate-600">Todavía no hay puntos de inmersión verificados en este destino.</p>}
      </section>
    </main>
  );
}
