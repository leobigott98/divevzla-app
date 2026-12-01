'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Compass, MapPin, Waves } from 'lucide-react';
import L from 'leaflet';
import type { DivingCatalog } from '@/lib/diving-catalog';
import 'leaflet/dist/leaflet.css';

const markerIcon = (active: boolean) => L.divIcon({
  className: 'dive-map-pin',
  html: `<span class="block size-6 rounded-full border-2 border-white shadow-md ${active ? 'bg-yellow-400 ring-4 ring-yellow-400/30' : 'bg-blue-700'}"><span class="mx-auto mt-[6px] block size-2 rounded-full bg-white"></span></span>`,
  iconSize: [24, 24],
  iconAnchor: [12, 12],
  tooltipAnchor: [0, -11],
});

export default function LandingDiveMap({ sites, destinations, destinationsWithProviders }: DivingCatalog & { destinationsWithProviders: string[] }) {
  const spots = useMemo(() => sites.flatMap(site => {
    const destination = destinations.find(item => item.slug === site.destination);
    const lat = Number(site.latitude);
    const lng = Number(site.longitude);
    if (!destination || !Number.isFinite(lat) || !Number.isFinite(lng)) return [];
    return [{ site, destination, lat, lng }];
  }), [sites, destinations]);

  const [scope, setScope] = useState<'venezuela' | 'todos'>(spots.some(({ destination }) => destination.group === 'venezuela') ? 'venezuela' : 'todos');
  const [slug, setSlug] = useState('');
  const [tilesFailed, setTilesFailed] = useState(false);
  const container = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map | null>(null);
  const markers = useRef(new Map<string, L.Marker>());
  const visible = useMemo(() => spots.filter(({ destination }) => scope === 'todos' || destination.group === 'venezuela'), [spots, scope]);
  const active = visible.find(({ site }) => site.slug === slug);

  useEffect(() => {
    if (!container.current) return;
    const instance = L.map(container.current, {
      scrollWheelZoom: false, worldCopyJump: true, zoomControl: false, minZoom: 2,
    }).setView([10.8, -67], 5);
    L.control.zoom({ position: 'topright' }).addTo(instance);
    const tiles = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).addTo(instance);
    const handleTileError = () => setTilesFailed(true);
    const handleTileLoad = () => setTilesFailed(false);
    tiles.on('tileerror', handleTileError).on('tileload', handleTileLoad);
    const resize = new ResizeObserver(() => instance.invalidateSize({ pan: false }));
    resize.observe(container.current);
    map.current = instance;
    return () => {
      resize.disconnect();
      instance.remove();
      map.current = null;
    };
  }, []);

  useEffect(() => {
    const instance = map.current;
    if (!instance) return;
    const layer = L.layerGroup().addTo(instance);
    const entries = new Map<string, L.Marker>();
    const bounds = L.latLngBounds([]);
    for (const { site, destination, lat, lng } of visible) {
      const tooltip = document.createElement('div');
      const name = document.createElement('strong');
      name.textContent = site.name;
      tooltip.append(name, document.createElement('br'), document.createTextNode(destination.name));
      const marker = L.marker([lat, lng], { icon: markerIcon(false), title: site.name, alt: site.name })
        .bindTooltip(tooltip, { direction: 'top' }).addTo(layer);
      const activate = () => {
        setSlug(site.slug);
        instance.panInside(marker.getLatLng(), { padding: [48, 55] });
      };
      marker.on('click', activate);
      marker.getElement()?.addEventListener('keydown', event => {
        if (event.key !== 'Enter' && event.key !== ' ') return;
        event.preventDefault();
        event.stopPropagation();
        activate();
      });
      entries.set(site.slug, marker);
      bounds.extend([lat, lng]);
    }
    markers.current = entries;
    if (bounds.isValid()) instance.fitBounds(bounds, { padding: [38, 42], maxZoom: 12, animate: false });
    return () => {
      layer.remove();
      markers.current = new Map();
    };
  }, [visible]);

  useEffect(() => {
    for (const [id, marker] of markers.current) {
      marker.setIcon(markerIcon(id === active?.site.slug)).setZIndexOffset(id === active?.site.slug ? 250 : 0);
      marker.getElement()?.setAttribute('aria-pressed', String(id === active?.site.slug));
    }
  }, [active, visible]);

  function selectSite(id: string) {
    setSlug(id);
    const marker = markers.current.get(id);
    const instance = map.current;
    if (!marker || !instance) return;
    instance.setView(marker.getLatLng(), Math.max(instance.getZoom(), 9), {
      animate: !window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    });
    marker.openTooltip();
  }

  const preview = active?.site.gallery?.[0];
  return (
    <section aria-labelledby="dive-map-title" className="space-y-4 rounded-3xl border border-blue-100 bg-blue-50/80 p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 id="dive-map-title" className="text-2xl font-bold text-slate-900 sm:text-3xl">Mapa de sitios de buceo</h2>
          <p className="mt-1 text-sm text-slate-600">Selecciona un marcador para ver el sitio y su destino.</p>
        </div>
        <div className="inline-flex rounded-full border border-blue-100 bg-white p-1" aria-label="Región del mapa" role="group">
          {(['venezuela', 'todos'] as const).map(item => (
            <button type="button" key={item} aria-pressed={item === scope}
              className={`rounded-full px-4 py-2 text-sm font-semibold transition ${item === scope ? 'bg-blue-800 text-white' : 'text-blue-800 hover:bg-blue-50'}`}
              onClick={() => { setSlug(''); setScope(item); }}>
              {item === 'venezuela' ? 'Venezuela' : 'Todos'}
            </button>
          ))}
        </div>
      </div>
      <div className="grid gap-4 lg:grid-cols-[minmax(0,2.4fr)_minmax(260px,1fr)]">
        <div className="relative isolate overflow-hidden rounded-2xl border border-slate-200 bg-white">
          <div ref={container} aria-label="Mapa interactivo de sitios de buceo" className="h-80 w-full bg-blue-100 sm:h-[29rem]" />
          {tilesFailed && <p role="status" className="absolute bottom-7 left-3 z-[1000] max-w-[75%] rounded bg-white p-2 text-xs text-slate-700">Parte del mapa no cargó. Puedes elegir un sitio en el selector.</p>}
        </div>
        <div className="flex min-w-0 flex-col gap-3">
          <label className="flex flex-col gap-1 text-sm font-semibold text-slate-700">
            Buscar en el mapa
            <select value={active?.site.slug || ''} onChange={event => selectSite(event.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-normal">
              <option value="">Selecciona un sitio</option>
              {visible.map(({ site }) => <option key={site.slug} value={site.slug}>{site.name}</option>)}
            </select>
          </label>
          {active ? (
            <article className="flex flex-1 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="relative">
                <img src={preview?.url || active.destination.imagePath || '/images/catalog/arrecife.jpg'} alt={preview?.alternativeText || ''} className="h-36 w-full object-cover sm:h-40" />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 to-transparent" />
                <h3 className="absolute inset-x-4 bottom-3 text-xl font-bold text-white">{active.site.name}</h3>
              </div>
              <div className="flex flex-1 flex-col gap-3 p-4">
                <p className="flex items-start gap-2 text-sm font-medium text-slate-700"><MapPin size={16} className="mt-0.5 shrink-0 text-blue-700" />{active.destination.name}</p>
                {active.site.description && <p className="line-clamp-3 text-sm text-slate-600">{active.site.description}</p>}
                <p className="flex items-start gap-2 text-xs text-slate-600"><Waves size={15} className="shrink-0 text-blue-700" />{active.destination.environment}</p>
                <div className="mt-auto flex flex-wrap items-center gap-3">
                  <Link href={`/sitios/${active.site.slug}`} className="inline-flex items-center gap-1 rounded-md bg-blue-800 px-3 py-2 text-sm font-semibold text-white">Ver sitio <ArrowRight size={14} /></Link>
                  <Link href={`/destinos/${active.destination.slug}`} className="text-sm font-medium text-blue-800 underline">Ver destino</Link>
                  {destinationsWithProviders.includes(active.destination.slug) && <Link href={`/directorio?destino=${active.destination.slug}`} className="text-sm font-medium text-blue-800 underline">Ver aliados</Link>}
                </div>
              </div>
            </article>
          ) : (
            <div className="grid flex-1 place-items-center rounded-2xl border border-dashed border-blue-200 bg-white/70 p-6 text-center">
              <div><Compass className="mx-auto mb-3 text-blue-800" /><p className="font-semibold text-slate-800">{visible.length} {visible.length === 1 ? 'sitio en el mapa' : 'sitios en el mapa'}</p><p className="mt-2 text-sm text-slate-600">Elige uno para abrir su ficha.</p></div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
