import Link from 'next/link';
import { getAds } from '@/lib/business-server';
import { getDirectory } from '@/lib/dive-directory';
import { getDivingCatalog } from '@/lib/diving-catalog';
import { secondary } from '../components/BusinessWorkspace';
import { CampaignPlacement } from '../components/CampaignPlacement';
import { PageBanner } from '../components/PageBanner';
import { DirectoryList } from './DirectoryList';

export const metadata = { title: 'Directorio de buceo | Dive Vzla' };

export default async function DirectoryPage({ searchParams }: { searchParams: Promise<{ destino?: string }> }) {
  const [{ destino }, providers, ads] = await Promise.all([searchParams, getDirectory(), getAds('directory')]);
  const destination = destino ? (await getDivingCatalog()).destinations.find(item => item.slug === destino) : undefined;
  const entries = destination ? providers.filter(provider => provider.destinationSlug === destination.slug) : providers;

  return (
    <main className="min-h-screen bg-slate-50">
      <PageBanner title="Directorio de buceo" subtitle={destination ? `Aliados en ${destination.name}.` : 'Contacta con centros de buceo, escuelas, operadores y tiendas en Venezuela.'} image="/images/catalog/buceo.jpg" back={{ href: '/#providers', label: 'Portada' }} />
      <div className="mx-auto max-w-7xl space-y-5 px-5 py-9 sm:px-9">
        <div className="flex justify-end"><Link href="/cuenta/aliados" className={secondary}>Registra tu centro o tienda</Link></div>
        <CampaignPlacement ads={ads} placement="directory" />
        <DirectoryList providers={entries} destination={destination?.slug} />
      </div>
    </main>
  );
}
