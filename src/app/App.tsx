'use client';
import Link from 'next/link';
import type { DivingCatalog } from '@/lib/diving-catalog';
import { CatalogCarousel } from './components/CatalogCarousel';
import { SiteCard } from './components/SiteCard';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { InteractiveMap } from './components/InteractiveMap';
import { StoreSection } from './components/StoreSection';
import { DestinationsSection } from './components/DestinationsSection';
import { ProvidersSection } from './components/ProvidersSection';
import { TestimonialsSection } from './components/TestimonialsSection';
import { PodcastSection } from './components/PodcastSection';
import { ExpoDiveSection } from './components/ExpoDiveSection';
import { Footer } from './components/Footer';

export default function App({ signedIn, authStatus, destinations, sites }: DivingCatalog & { signedIn: boolean; authStatus?: string }) {
  return (
    <div className="min-h-screen bg-background">
      <Header signedIn={signedIn} authStatus={authStatus} />
      
      <main className="pt-16">
        <HeroSection />
        <InteractiveMap />
        <section id="sitios-de-buceo" className="mx-auto max-w-7xl scroll-mt-20 space-y-5 px-5 py-12">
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
        <ExpoDiveSection />
        <StoreSection />
        <DestinationsSection destinations={destinations} />
        <ProvidersSection />
        <TestimonialsSection />
        <PodcastSection />
      </main>
      
      <Footer />
    </div>
  );
}


