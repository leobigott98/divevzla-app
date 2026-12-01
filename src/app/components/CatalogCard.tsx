import Link from 'next/link';
import { ArrowRight, CalendarDays, MapPin, Plane, Waves } from 'lucide-react';
import type { Destination, DiveSite } from '@/lib/diving-catalog';
import { Badge } from './ui/badge';
import { Button } from './ui/button';

export function CatalogCard({ destination, site }: { destination: Destination; site?: DiveSite }) {
  const name = site?.name || destination.name;
  const photo = site?.gallery?.[0];
  const highlights = destination.environment.split(',').map(item => item.trim().replace(/\.$/, '')).filter(Boolean).slice(0, 3);
  const href = site ? `/sitios/${site.slug}` : `/destinos/${destination.slug}`;

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition-shadow hover:shadow-lg">
      <div className="relative overflow-hidden">
        <img src={photo?.url || destination.imagePath || '/images/catalog/arrecife.jpg'} alt="" loading="lazy" className="h-60 w-full object-cover transition-transform duration-300 group-hover:scale-105" />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/5 to-transparent" />
        {destination.group === 'internacional' && <Badge className="absolute right-4 top-4 bg-blue-700 text-white"><Plane /> Internacional</Badge>}
        <div className="absolute inset-x-4 bottom-4 text-white">
          <h3 className="text-xl font-bold">{name}</h3>
          <p className="mt-1 flex items-center gap-1 text-sm"><MapPin size={15} />{site ? destination.name : destination.region}</p>
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-4 p-5">
        <p className="line-clamp-3 text-sm leading-relaxed text-slate-700">{site?.description || destination.description}</p>
        <div className="space-y-2">
          <p className="text-sm font-semibold">Destacados</p>
          <div className="flex flex-wrap gap-1.5">{highlights.map((highlight, index) => <Badge key={index} variant="secondary">{highlight}</Badge>)}</div>
        </div>
        <div className="mt-auto flex items-center justify-between gap-3 border-t pt-4">
          <div className="min-w-0">
            <p className="flex items-center gap-1 text-xs text-slate-500">{site ? <Waves size={13} /> : <CalendarDays size={13} />}{site ? 'Nivel del destino' : 'Mejor época'}</p>
            <p className="line-clamp-2 text-sm font-medium">{site ? destination.level : destination.season}</p>
          </div>
          <Button asChild variant="outline" size="sm" className="shrink-0"><Link href={href} aria-label={`Ver detalles de ${name}`}>Ver detalles <ArrowRight /></Link></Button>
        </div>
      </div>
    </article>
  );
}
