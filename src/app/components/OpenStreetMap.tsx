type Place = { name: string; latitude: number | string; longitude: number | string };

export function OpenStreetMap({ place, radius = 0.045 }: { place: Place; radius?: number }) {
  const lat = Number(place.latitude);
  const lon = Number(place.longitude);
  if (!Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) return null;
  const params = new URLSearchParams({
    bbox: [Math.max(-180, lon - radius), Math.max(-85, lat - radius), Math.min(180, lon + radius), Math.min(85, lat + radius)].join(','),
    layer: 'mapnik',
    marker: `${lat},${lon}`,
  });
  return (
    <figure className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <iframe title={`Mapa de ${place.name}`} loading="lazy" referrerPolicy="no-referrer"
        src={`https://www.openstreetmap.org/export/embed.html?${params}`}
        className="block h-72 w-full border-0 sm:h-96" />
      <figcaption className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-sm text-slate-600">
        <span>{lat.toFixed(5)}, {lon.toFixed(5)}</span>
        <a className="font-medium text-blue-700 underline" href={`https://www.openstreetmap.org/?mlat=${lat}&mlon=${lon}#map=13/${lat}/${lon}`}>Abrir en OpenStreetMap</a>
      </figcaption>
    </figure>
  );
}
