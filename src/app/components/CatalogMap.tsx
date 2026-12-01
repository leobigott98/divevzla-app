'use client';

import { useState } from 'react';
import { OpenStreetMap } from './OpenStreetMap';

export function CatalogMap({ places }: { places: { slug: string; name: string; latitude: number; longitude: number }[] }) {
  const [slug, setSlug] = useState(places[0]?.slug);
  const place = places.find(item => item.slug === slug) ?? places[0];
  if (!place) return null;
  return (
    <section className="space-y-4 rounded-3xl border border-blue-100 bg-blue-50 p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl font-bold text-slate-900">Explora el mapa</h2>
        <label className="flex items-center gap-2 text-sm font-medium">
          <span>Ubicación</span>
          <select className="max-w-52 rounded-lg border bg-white px-3 py-2 sm:max-w-xs" value={place.slug} onChange={event => setSlug(event.target.value)}>
            {places.map(item => <option key={item.slug} value={item.slug}>{item.name}</option>)}
          </select>
        </label>
      </div>
      <OpenStreetMap place={place} />
    </section>
  );
}
