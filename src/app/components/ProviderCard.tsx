import Link from 'next/link';
import { ArrowRight, MapPin, Waves } from 'lucide-react';
import type { Provider } from '@/lib/dive-directory';

export function ProviderCard({ provider }: { provider: Provider }) {
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition-shadow hover:shadow-lg">
      <div className="grid h-44 place-items-center border-b border-slate-100 bg-[radial-gradient(ellipse_at_center,#fff_45%,#eff6ff_100%)] p-5">
        {provider.logoPath ? <img src={provider.logoPath} alt="" loading="lazy" className="max-h-32 w-full max-w-48 object-contain" />
          : <Waves size={44} className="text-blue-800" />}
      </div>
      <div className="flex flex-1 flex-col gap-2.5 p-5">
        <h3 className="text-xl font-bold text-slate-900">{provider.name}</h3>
        {provider.location && <p className="flex items-center gap-1.5 text-sm text-slate-600"><MapPin size={15} className="shrink-0 text-blue-700" />{provider.location}</p>}
        <p className="text-sm text-slate-700">{provider.specialty}</p>
        <Link href={`/directorio/${provider.slug}`} aria-label={`Ver ficha de ${provider.name}`} className="mt-auto inline-flex items-center gap-1 self-start rounded-lg border border-blue-100 px-3 py-2 text-sm font-semibold text-blue-800 hover:bg-blue-50">Ver ficha <ArrowRight size={15} /></Link>
      </div>
    </article>
  );
}
