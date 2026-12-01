'use server';

import { randomUUID } from 'node:crypto';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { getDivingCatalog } from '@/lib/diving-catalog';
import { getDiveLog, getDiveLogContext, PHOTO_BUCKET, PHOTO_NAME, photoFolder } from '@/lib/dive-log';

export type DiveFormState = { error?: string; message?: string };
const base = '/cuenta/bitacora';
const fileExtensions: Record<string, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };

export async function saveDive(id: string | null, _state: DiveFormState, form: FormData): Promise<DiveFormState> {
  const date = String(form.get('date') || '');
  const dateObject = new Date(date + 'T00:00:00Z');
  const depth = Number(form.get('depth'));
  const duration = Number(form.get('duration'));
  const notes = String(form.get('notes') || '').trim();
  const requestedSlug = String(form.get('site') || '');
  const customName = String(form.get('siteName') || '').trim();

  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(dateObject.valueOf()) || dateObject.toISOString().slice(0, 10) !== date || date.slice(0, 4) === '0000') {
    return { error: 'Ingresa una fecha válida.' };
  }
  if (!Number.isFinite(depth) || depth <= 0 || depth > 999 || Math.abs(depth * 10 - Math.round(depth * 10)) > 1e-8) {
    return { error: 'Ingresa la profundidad en metros, con hasta un decimal.' };
  }
  if (!Number.isInteger(duration) || duration < 1 || duration > 1440) {
    return { error: 'Ingresa una duración entre 1 y 1440 minutos.' };
  }
  if (notes.length > 4000) return { error: 'Las notas admiten hasta 4000 caracteres.' };

  const existing = id ? await getDiveLog(id) : null;
  const context = existing ?? await getDiveLogContext();
  const previous = existing?.dive;
  if (previous?.deleting_at) return { error: 'Esta inmersión se está eliminando.' };
  let siteName = customName;
  if (requestedSlug) {
    if (previous?.site_slug === requestedSlug) {
      siteName = previous.site_name;
    } else {
      try {
        const { sites } = await getDivingCatalog();
        siteName = sites.find(site => site.slug === requestedSlug)?.name || '';
      } catch {
        return { error: 'El catálogo no respondió. Puedes intentar de nuevo o escribir el nombre del sitio.' };
      }
    }
  }
  if (!siteName || siteName.length > 255) return { error: 'Elige un sitio del catálogo o escribe su nombre.' };

  const values = {
    dive_date: date,
    site_slug: requestedSlug || null,
    site_name: siteName,
    depth_m: depth,
    duration_min: duration,
    notes,
  };
  const query = id ? context.supabase.from('dive_logs').update(values).eq('id', id).is('deleting_at', null)
    : context.supabase.from('dive_logs').insert(values);
  const { data, error } = await query.select('id').single();
  if (error || !data) return { error: 'No se pudo guardar la inmersión. Intenta de nuevo.' };
  redirect(`${base}/${data.id}?guardado=1`);
}

export async function addPhoto(id: string, _state: DiveFormState, form: FormData): Promise<DiveFormState> {
  const file = form.get('photo');
  if (!(file instanceof File) || !Object.hasOwn(fileExtensions, file.type) || file.size < 1 || file.size > 4 * 1024 * 1024) {
    return { error: 'Elige una imagen JPG, PNG o WebP de hasta 4 MB.' };
  }
  const signature = Buffer.from(await file.slice(0, 12).arrayBuffer());
  const plausible = file.type === 'image/jpeg' ? signature.subarray(0, 3).equals(Buffer.from([255, 216, 255]))
    : file.type === 'image/png' ? signature.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))
    : signature.toString('ascii', 0, 4) === 'RIFF' && signature.toString('ascii', 8, 12) === 'WEBP';
  if (!plausible) return { error: 'El contenido del archivo no coincide con su formato de imagen.' };
  const { supabase, user, dive } = await getDiveLog(id);
  if (dive.deleting_at) return { error: 'Esta inmersión se está eliminando.' };
  const folder = photoFolder(user.id, id);
  const bucket = supabase.storage.from(PHOTO_BUCKET);
  const { data: photos, error: listError } = await bucket.list(folder, { limit: 12 });
  if (listError) return { error: 'No se pudo consultar el espacio para las fotos.' };
  if (photos.length >= 12) return { error: 'Puedes guardar hasta 12 fotos por inmersión desde la bitácora.' };
  const { error } = await bucket.upload(`${folder}/${randomUUID()}.${fileExtensions[file.type]}`, file, { contentType: file.type });
  if (error) return { error: 'No se pudo adjuntar la foto.' };
  revalidatePath(`${base}/${id}`);
  return { message: 'Foto adjuntada.' };
}

export async function removePhoto(id: string, name: string): Promise<void> {
  if (!PHOTO_NAME.test(name)) return;
  const { supabase, user } = await getDiveLog(id);
  const { error } = await supabase.storage.from(PHOTO_BUCKET).remove([`${photoFolder(user.id, id)}/${name}`]);
  if (error) redirect(`${base}/${id}?error=foto`);
  redirect(`${base}/${id}`);
}

export async function removeDive(id: string, form: FormData): Promise<void> {
  if (form.get('confirm') !== 'on') return;
  const { supabase, user, dive } = await getDiveLog(id);
  if (!dive.deleting_at) {
    const { error } = await supabase.from('dive_logs').update({ deleting_at: new Date().toISOString() }).eq('id', id);
    if (error) redirect(`${base}/${id}?error=eliminar`);
  }

  const folder = photoFolder(user.id, id);
  const bucket = supabase.storage.from(PHOTO_BUCKET);
  for (;;) {
    const { data: photos, error: listError } = await bucket.list(folder, { limit: 100 });
    if (listError) redirect(`${base}/${id}?error=eliminar`);
    if (!photos.length) break;
    const { error } = await bucket.remove(photos.map(photo => `${folder}/${photo.name}`));
    if (error) redirect(`${base}/${id}?error=eliminar`);
  }

  const { error } = await supabase.from('dive_logs').delete().eq('id', id);
  if (error) redirect(`${base}/${id}?error=eliminar`);
  redirect(base);
}
