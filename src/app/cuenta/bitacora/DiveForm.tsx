'use client';

import { useActionState, useState } from 'react';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Textarea } from '../../components/ui/textarea';
import { addPhoto, saveDive } from './actions';
import type { DiveLog } from '@/lib/dive-log';

type SiteOption = { slug: string; name: string };
const control = 'min-h-10 w-full rounded-md border bg-white px-3 py-2 text-sm';

export function DiveForm({ dive, sites, initialSite }: { dive?: DiveLog; sites: SiteOption[]; initialSite?: string }) {
  const [state, action, pending] = useActionState(saveDive.bind(null, dive?.id ?? null), {});
  const [site, setSite] = useState(dive?.site_slug || initialSite || '');
  const [fields, setFields] = useState({
    date: dive?.dive_date || '',
    siteName: dive?.site_slug ? '' : dive?.site_name || '',
    depth: dive ? String(dive.depth_m) : '',
    duration: dive ? String(dive.duration_min) : '',
    notes: dive?.notes || '',
  });
  const update = (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = event.currentTarget;
    setFields(previous => ({ ...previous, [name]: value }));
  };
  return (
    <form action={action} className="space-y-4">
      <label className="block space-y-1">
        <span className="font-medium">Fecha de la inmersión</span>
        <Input name="date" type="date" required value={fields.date} onChange={update} />
      </label>
      <label className="block space-y-1">
        <span className="font-medium">Sitio de buceo</span>
        <select name="site" className={control} value={site} onChange={event => setSite(event.target.value)}>
          <option value="">Escribir el nombre del sitio</option>
          {dive?.site_slug && !sites.some(item => item.slug === dive.site_slug) &&
            <option value={dive.site_slug}>{dive.site_name} (guardado)</option>}
          {sites.map(item => <option value={item.slug} key={item.slug}>{item.name}</option>)}
        </select>
      </label>
      {!site && (
        <label className="block space-y-1">
          <span className="font-medium">Nombre del sitio</span>
          <Input name="siteName" required maxLength={255} value={fields.siteName} onChange={update} />
        </label>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block space-y-1">
          <span className="font-medium">Profundidad máxima (m)</span>
          <Input name="depth" type="number" step="0.1" min="0.1" max="999" required value={fields.depth} onChange={update} />
        </label>
        <label className="block space-y-1">
          <span className="font-medium">Duración (min)</span>
          <Input name="duration" type="number" min="1" max="1440" required value={fields.duration} onChange={update} />
        </label>
      </div>
      <label className="block space-y-1">
        <span className="font-medium">Notas</span>
        <Textarea name="notes" rows={4} maxLength={4000} value={fields.notes} onChange={update} />
      </label>
      {state.error && <p role="alert" className="text-sm text-red-700">{state.error}</p>}
      <Button disabled={pending}>{pending ? 'Guardando…' : 'Guardar inmersión'}</Button>
    </form>
  );
}

export function PhotoForm({ id }: { id: string }) {
  const [state, action, pending] = useActionState(addPhoto.bind(null, id), {});
  return (
    <form action={action} className="space-y-3">
      <label className="block space-y-1">
        <span className="font-medium">Adjuntar una foto</span>
        <Input name="photo" type="file" accept="image/jpeg,image/png,image/webp" aria-describedby="photo-form-help" required />
      </label>
      <p id="photo-form-help" className="text-sm text-slate-600">JPG, PNG o WebP. Hasta 4 MB por archivo.</p>
      {state.error && <p role="alert" className="text-sm text-red-700">{state.error}</p>}
      {state.message && <p role="status" className="text-sm text-green-800">{state.message}</p>}
      <Button disabled={pending}>{pending ? 'Adjuntando…' : 'Adjuntar foto'}</Button>
    </form>
  );
}
