import Link from 'next/link';
import { getDiveLogContext } from '@/lib/dive-log';
import { getDivingCatalog } from '@/lib/diving-catalog';
import { DiveForm } from '../DiveForm';

export default async function NewDivePage({ searchParams }: { searchParams: Promise<{ sitio?: string }> }) {
  await getDiveLogContext();
  const { sitio } = await searchParams;
  const catalog = await getDivingCatalog().catch(() => null);
  const sites = catalog?.sites || [];
  return (
    <main className="mx-auto max-w-2xl space-y-6 px-5 py-12">
      <Link href="/cuenta/bitacora" className="text-blue-700 underline">Volver a mi bitácora</Link>
      <h1 className="text-3xl font-bold">Registrar inmersión</h1>
      <p>Solo tú puedes ver esta entrada. Después de guardarla podrás adjuntar fotos.</p>
      {!catalog && <p role="status">El catálogo no está disponible. Puedes escribir el sitio.</p>}
      <DiveForm sites={sites} initialSite={sites.find(site => site.slug === sitio)?.slug} />
    </main>
  );
}
