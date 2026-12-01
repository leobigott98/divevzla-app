import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getDivingCatalog } from '@/lib/diving-catalog';
import { CatalogCarousel } from '../../components/CatalogCarousel';
import { OpenStreetMap } from '../../components/OpenStreetMap';
import { PageBanner } from '../../components/PageBanner';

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
    <main className="min-h-screen bg-slate-50">
      <PageBanner title={site.name} subtitle={destination.name} image={site.gallery?.[0]?.url || destination.imagePath} back={{ href: '/sitios', label: 'Todos los sitios' }}>
        <Link href={`/cuenta/bitacora/nueva?sitio=${site.slug}`} className="inline-block rounded-md bg-yellow-400 px-4 py-2 font-semibold text-slate-950">Registrar una inmersión aquí</Link>
      </PageBanner>
      <div className="mx-auto grid max-w-7xl gap-8 px-5 py-10 sm:px-9 lg:grid-cols-[1.25fr_1fr]">
        <section className="min-w-0 space-y-5">
          <h2 className="text-2xl font-bold">Galería</h2>
          {figures.length > 1 ? <CatalogCarousel label={`Fotos de ${site.name}`}>{figures}</CatalogCarousel> : figures}
          {site.description && <p className="leading-relaxed text-slate-700">{site.description}</p>}
        </section>
        <section className="space-y-4">
          <h2 className="text-2xl font-bold">Ubicación del sitio</h2>
          <OpenStreetMap place={site} radius={0.018} />
          <div className="flex flex-wrap justify-between gap-3 text-sm">
            <a className="text-blue-700 underline" href={site.coordinateSource}>Fuente de coordenadas</a>
            <Link href={`/destinos/${destination.slug}`} className="text-blue-700 underline">Ver destino</Link>
          </div>
        </section>
      </div>
    </main>
  );
}
