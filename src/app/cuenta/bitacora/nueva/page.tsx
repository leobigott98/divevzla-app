import { PageBanner } from '../../../components/PageBanner';
import { getDiveLogContext } from '@/lib/dive-log';
import { getDivingCatalog } from '@/lib/diving-catalog';
import { DiveForm } from '../DiveForm';

export default async function NewDivePage({ searchParams }: { searchParams: Promise<{ sitio?: string }> }) {
  await getDiveLogContext();
  const { sitio } = await searchParams;
  const catalog = await getDivingCatalog().catch(() => null);
  const sites = catalog?.sites || [];
  return (
    <main className="min-h-screen bg-slate-50">
      <PageBanner title="Registrar inmersión" subtitle="Completa los datos de tu buceo. La inmersión se guarda como privada." back={{ href: '/cuenta/bitacora', label: 'Mi bitácora' }} />
      <div className="relative mx-auto -mt-7 max-w-3xl px-5 pb-12">
        <section className="space-y-4 rounded-2xl border bg-white p-6 shadow-sm sm:p-8">
          <h2 className="text-xl font-bold">Datos de la inmersión</h2>
          {!catalog && <p role="status">El catálogo no está disponible. Puedes escribir el sitio.</p>}
          <DiveForm sites={sites} initialSite={sites.find(site => site.slug === sitio)?.slug} />
        </section>
      </div>
    </main>
  );
}
