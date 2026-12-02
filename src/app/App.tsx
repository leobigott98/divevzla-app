'use client';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import type { ReactNode } from 'react';
import type { Ad } from '@/lib/business';
import type { DivingCatalog } from '@/lib/diving-catalog';
import type { Provider } from '@/lib/dive-directory';
import { CatalogCarousel } from './components/CatalogCarousel';
import { SiteCard } from './components/SiteCard';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { DestinationsSection } from './components/DestinationsSection';
import { ProvidersSection } from './components/ProvidersSection';
import { TestimonialsSection } from './components/TestimonialsSection';
import { PodcastSection } from './components/PodcastSection';
import { Footer } from './components/Footer';
import { CampaignPlacement } from './components/CampaignPlacement';

const LandingDiveMap = dynamic(() => import('./components/LandingDiveMap'), {
  ssr: false,
  loading: () => <div role="status" className="rounded-2xl bg-blue-50 p-8 text-blue-800">Cargando mapa de buceo…</div>,
});

export default function App({ signedIn, authStatus, authPurpose, destinations, sites, providers, ads, commerce }: DivingCatalog & {
  signedIn: boolean; authStatus?: string; authPurpose?: string; providers: Provider[]; ads: Ad[]; commerce: ReactNode;
}) {
  const destinationsWithProviders = providers.flatMap(provider => provider.destinationSlug ? [provider.destinationSlug] : []);
  return (
    <div className="min-h-screen bg-background">
      <Header signedIn={signedIn} authStatus={authStatus} authPurpose={authPurpose} />
      
      <main className="pt-16">
        <HeroSection />
        {!!ads.length && <div className="mx-auto max-w-7xl px-5 pt-6 sm:px-9"><CampaignPlacement ads={ads} placement="home" /></div>}
        <div id="sites" className="mx-auto max-w-7xl scroll-mt-20 px-5 pt-12 sm:px-9">
          <LandingDiveMap sites={sites} destinations={destinations} destinationsWithProviders={destinationsWithProviders} />
        </div>
        <section id="sitios-de-buceo" className="mx-auto max-w-7xl scroll-mt-20 space-y-5 px-5 py-12 sm:px-9">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-3xl font-bold">Sitios de buceo</h2>
            <Link href="/sitios" className="rounded-md bg-blue-700 px-4 py-2 font-medium text-white">Ver todos los sitios</Link>
          </div>
          {!!sites.length && (
            <CatalogCarousel label="Sitios de buceo" cards>
              {sites.map(site => {
                const destination = destinations.find(item => item.slug === site.destination);
                return destination && <SiteCard key={site.slug} site={site} destination={destination} />;
              })}
            </CatalogCarousel>
          )}
        </section>
        {commerce}
        <DestinationsSection destinations={destinations} />
        <ProvidersSection providers={providers} />
        <TestimonialsSection />
        <PodcastSection />
      </main>
      
      <Footer />
    </div>
  );
}
