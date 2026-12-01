import Link from 'next/link';
import type { Destination, DiveSite } from '@/lib/diving-catalog';

export function SiteCard({ site, destination }: { site: DiveSite; destination: Destination }) {
  const photo = site.gallery?.[0];
  return (
    <article className="overflow-hidden rounded-xl border bg-white">
      <Link href={`/sitios/${site.slug}`} className="block text-slate-900 hover:underline">
        <img src={photo?.url || destination.imagePath || '/images/catalog/arrecife.jpg'} alt={photo?.alternativeText || ''} loading="lazy" className="h-44 w-full object-cover" />
        <div className="space-y-1 p-4">
          <h3 className="text-lg font-semibold">{site.name}</h3>
          <p className="text-sm text-slate-600">{destination.name}</p>
          {!photo && <p className="text-xs text-slate-500">{destination.imagePath ? 'Foto del destino' : 'Foto ilustrativa'}</p>}
        </div>
      </Link>
    </article>
  );
}
