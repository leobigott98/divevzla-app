'use client';

import { useActionState, useState } from 'react';
import type { ProfileSettings } from '@/lib/diver-profile';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Textarea } from '../../components/ui/textarea';
import { saveDivePublication, saveProfile } from './actions';

export function ProfileForm({ profile, accountName }: { profile?: ProfileSettings; accountName: string }) {
  const [state, action, pending] = useActionState(saveProfile, {});
  const [fields, setFields] = useState({
    handle: profile?.handle || '',
    name: profile?.display_name || accountName,
    location: profile?.location || '',
    bio: profile?.bio || '',
  });
  const update = (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = event.currentTarget;
    setFields(previous => ({ ...previous, [name]: value }));
  };
  const [visible, setVisible] = useState(profile?.visible ?? true);

  return (
    <form action={action} className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block space-y-2">
          <span className="font-medium">Nombre público</span>
          <Input name="name" maxLength={100} value={fields.name} onChange={update} required />
        </label>
        <label className="block space-y-2">
          <span className="font-medium">Nombre de usuario</span>
          <Input name="handle" minLength={3} maxLength={30} pattern="[a-zA-Z0-9][a-zA-Z0-9\-]{2,29}" value={fields.handle} onChange={update} aria-describedby="handle-hint" required />
          <span id="handle-hint" className="block text-sm text-slate-500">Este nombre aparece en el enlace de tu perfil.</span>
        </label>
      </div>
      <label className="block space-y-2">
        <span className="font-medium">Ubicación <span className="font-normal text-slate-500">(opcional)</span></span>
        <Input name="location" maxLength={100} value={fields.location} onChange={update} />
      </label>
      <label className="block space-y-2">
        <span className="font-medium">Sobre mí</span>
        <Textarea name="bio" rows={4} maxLength={600} value={fields.bio} onChange={update} />
      </label>
      <label className="flex items-start gap-3 rounded-xl bg-blue-50 p-4">
        <input name="visible" type="checkbox" checked={visible} onChange={event => setVisible(event.target.checked)} className="mt-1" />
        <span><strong className="block">Mostrar mi perfil públicamente</strong><span className="text-sm text-slate-600">Al ocultarlo también se ocultan las inmersiones compartidas. Si lo vuelves a activar, se mostrarán de nuevo.</span></span>
      </label>
      {state.error && <p role="alert" className="text-sm text-red-700">{state.error}</p>}
      <Button disabled={pending}>{pending ? 'Guardando…' : 'Guardar perfil'}</Button>
    </form>
  );
}

export function DivePublicationForm({ id, published, photos, caption }: { id: string; published: boolean; photos: boolean; caption: string }) {
  const [state, action, pending] = useActionState(saveDivePublication.bind(null, id), {});
  const [captionValue, setCaption] = useState(caption);
  const [includePhotos, setIncludePhotos] = useState(photos);

  return (
    <form action={action} className="space-y-4">
      <label className="block space-y-2">
        <span className="font-medium">Descripción pública <span className="font-normal text-slate-500">(opcional)</span></span>
        <Textarea name="caption" rows={3} value={captionValue} onChange={event => setCaption(event.target.value)} maxLength={600} />
      </label>
      <label className="flex items-start gap-2 text-sm">
        <input name="photos" type="checkbox" className="mt-0.5" checked={includePhotos} onChange={event => setIncludePhotos(event.target.checked)} />
        <span>Mostrar también las fotos actuales y las que adjunte después a esta inmersión.</span>
      </label>
      {state.error && <p role="alert" className="text-sm text-red-700">{state.error}</p>}
      <div className="flex flex-wrap gap-3">
        <Button name="mode" value="publish" disabled={pending}>{published ? 'Actualizar publicación' : 'Publicar inmersión'}</Button>
        {published && <Button name="mode" value="hide" variant="outline" disabled={pending}>Volver a privada</Button>}
      </div>
    </form>
  );
}
