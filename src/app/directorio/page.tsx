import { getDirectory } from '@/lib/dive-directory';
import { getDivingCatalog } from '@/lib/diving-catalog';
import { PageBanner } from '../components/PageBanner';
import { DirectoryList } from './DirectoryList';

export const metadata = { title: 'Directorio de buceo | Dive Vzla' };

export default async function DirectoryPage({ searchParams }: { searchParams: Promise<{ destino?: string }> }) {
  const [{ destino }, providers] = await Promise.all([searchParams, getDirectory()]);
  const destination = destino ? (await getDivingCatalog()).destinations.find(item => item.slug === destino) : undefined;
  const entries = destination ? providers.filter(provider => provider.destinationSlug === destination.slug) : providers;

  return (
    <main className="min-h-screen bg-slate-50">
      <PageBanner title="Directorio de buceo" subtitle={destination ? `Aliados en ${destination.name}.` : 'Contacta con centros de buceo, escuelas, operadores y tiendas en Venezuela.'} image="/images/catalog/buceo.jpg" back={{ href: '/#providers', label: 'Portada' }} />
      <div className="mx-auto max-w-7xl px-5 py-9 sm:px-9"><DirectoryList providers={entries} destination={destination?.slug} /></div>
    </main>
  );
}
