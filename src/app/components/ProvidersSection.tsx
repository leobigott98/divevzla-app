import Link from 'next/link';
import type { Provider } from '@/lib/dive-directory';
import { CatalogCarousel } from './CatalogCarousel';
import { ProviderCard } from './ProviderCard';

export function ProvidersSection({ providers }: { providers: Provider[] }) {
  return (
    <section id="providers" className="scroll-mt-20 bg-slate-50 py-14">
      <div className="mx-auto max-w-7xl space-y-6 px-5 sm:px-9">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div><h2 className="text-3xl font-bold text-slate-900">Directorio de buceo</h2><p className="mt-2 text-slate-600">Encuentra centros, escuelas, tiendas y operadores en Venezuela.</p></div>
          <Link href="/directorio" className="rounded-lg bg-blue-700 px-4 py-2 font-semibold text-white">Ver todo el directorio</Link>
        </div>
        {!!providers.length && <CatalogCarousel label="Operadoras y aliados" cards>{providers.map(provider => <ProviderCard key={provider.slug} provider={provider} />)}</CatalogCarousel>}
      </div>
    </section>
  );
}
