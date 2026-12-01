'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Search } from 'lucide-react';
import type { Provider } from '@/lib/dive-directory';
import { ProviderCard } from '../components/ProviderCard';

const normalize = (value: string) => value.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim();

export function DirectoryList({ providers, destination }: { providers: Provider[]; destination?: string }) {
  const [query, setQuery] = useState('');
  const filtered = providers.filter(provider => normalize([provider.name, provider.location, provider.specialty].join(' ')).includes(normalize(query)));

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <label className="flex w-full items-center gap-2 rounded-xl border bg-white px-4 py-3 sm:max-w-md">
          <Search size={18} className="shrink-0 text-blue-800" />
          <input type="search" className="min-w-0 w-full bg-transparent outline-none focus-visible:ring-2 focus-visible:ring-blue-200" aria-label="Buscar en el directorio" placeholder="Nombre, ubicación o especialidad" value={query} onChange={e => setQuery(e.target.value)} />
        </label>
        <p role="status" className="text-sm text-slate-600">{filtered.length} {filtered.length === 1 ? 'aliado' : 'aliados'}</p>
      </div>
      {destination && <Link href="/directorio" className="inline-block text-sm font-medium text-blue-800 underline">Quitar filtro por destino</Link>}
      {filtered.length
        ? <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{filtered.map(item => <ProviderCard key={item.slug} provider={item} />)}</div>
        : <p className="rounded-xl border border-dashed bg-white p-6">No encontramos aliados con esta búsqueda.</p>}
    </section>
  );
}
