import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getDivingCatalog, mapLink } from '@/lib/diving-catalog';
import { CatalogCarousel } from '../../components/CatalogCarousel';

export default async function SitePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const catalog = await getDivingCatalog();
  const site = catalog.sites.find(item => item.slug === slug);
  const destination = catalog.destinations.find(item => item.slug === site?.destination);
  if (!site || !destination) notFound();

  const contextualPhotos = [
    ...(destination.imagePath ? [{ url: destination.imagePath, alternativeText: destination.name, caption: `Foto del destino · ${destination.imageCredit || destination.name}`, source: destination.imageSource }] : []),
    { url: '/images/catalog/buceo.jpg', alternativeText: '', caption: 'Foto ilustrativa · NOAA, CC0', source: 'https://commons.wikimedia.org/wiki/File:NOAA_scuba_diver_surveying_bleached_corals.jpg' },
    { url: '/images/catalog/arrecife.jpg', alternativeText: '', caption: 'Foto ilustrativa · Jerry Reid, dominio público', source: 'https://commons.wikimedia.org/wiki/File:Underwater_photo_of_coral_reef.jpg' },
  ];
  const photos = site.gallery?.length
    ? [...site.gallery, ...(site.gallery.length === 1 ? contextualPhotos.slice(0, 1) : [])]
    : contextualPhotos;
  const figures = photos.map(photo => (
    <figure key={photo.url} className="min-w-0">
      <img src={photo.url} alt={photo.alternativeText || ''} className="h-56 w-full rounded-xl object-cover sm:h-96" />
      {photo.caption && <figcaption className="mt-2 text-sm text-slate-600">{photo.source ? <a className="underline" href={photo.source}>{photo.caption}</a> : photo.caption}</figcaption>}
    </figure>
  ));

  return (
    <main className="mx-auto max-w-4xl space-y-6 px-5 py-12">
      <Link href="/sitios" className="font-medium text-blue-700 underline">Ver todos los sitios</Link>
      <h1 className="text-3xl font-bold sm:text-4xl">{site.name}</h1>
      <Link href={`/destinos/${destination.slug}`} className="text-blue-700 underline">{destination.name}</Link>
      {figures.length > 1 ? <CatalogCarousel label={`Fotos de ${site.name}`}>{figures}</CatalogCarousel> : figures}
      <p>{site.description || destination.region}</p>
      <p className="tabular-nums">{Number(site.latitude).toFixed(5)}, {Number(site.longitude).toFixed(5)}</p>
      <div className="flex flex-wrap gap-4">
        <a className="text-blue-700 underline" href={mapLink(site)}>Abrir en OpenStreetMap</a>
        <a className="text-blue-700 underline" href={site.coordinateSource}>Fuente de coordenadas</a>
        <Link href={`/cuenta/bitacora/nueva?sitio=${site.slug}`} className="text-blue-700 underline">Registrar una inmersión aquí</Link>
      </div>
    </main>
  );
}
