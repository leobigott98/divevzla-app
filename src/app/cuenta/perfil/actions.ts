'use server';

import { redirect } from 'next/navigation';
import { getDiveLogContext, getDiveLog } from '@/lib/dive-log';
import { HANDLE } from '@/lib/diver-profile';

type FormState = { error?: string; message?: string };

export async function saveProfile(_state: FormState, form: FormData): Promise<FormState> {
  const handle = String(form.get('handle') || '').trim().toLowerCase();
  const displayName = String(form.get('name') || '').trim();
  const location = String(form.get('location') || '').trim();
  const bio = String(form.get('bio') || '').trim();
  if (!HANDLE.test(handle)) return { error: 'Usa de 3 a 30 letras minúsculas, números o guiones para el nombre de usuario.' };
  if (!displayName || displayName.length > 100 || location.length > 100 || bio.length > 600) return { error: 'Revisa el nombre, la ubicación y la biografía.' };

  const { user, supabase } = await getDiveLogContext();
  const values = { handle, display_name: displayName, location, bio, visible: form.get('visible') === 'on' };
  const existing = await supabase.from('diver_profiles').select('handle').eq('user_id', user.id).maybeSingle();
  if (existing.error) return { error: 'No pudimos consultar tu perfil.' };
  const query = existing.data
    ? supabase.from('diver_profiles').update(values).eq('user_id', user.id)
    : supabase.from('diver_profiles').insert(values);
  const { error } = await query;
  if (error?.code === '23505') return { error: 'Ese nombre de usuario ya está en uso.' };
  if (error) return { error: 'No pudimos guardar tu perfil. Intenta de nuevo.' };
  redirect('/cuenta/perfil?guardado=1');
}

export async function saveDivePublication(id: string, _state: FormState, form: FormData): Promise<FormState> {
  const { user, dive, supabase } = await getDiveLog(id);
  if (dive.deleting_at) return { error: 'Esta inmersión se está eliminando.' };
  const mode = form.get('mode');
  if (mode !== 'publish' && mode !== 'hide') return { error: 'Acción inválida.' };
  const publish = mode === 'publish';
  const caption = String(form.get('caption') || '').trim();
  if (caption.length > 600) return { error: 'La descripción pública admite hasta 600 caracteres.' };

  if (publish) {
    const { data, error } = await supabase.from('diver_profiles').select('visible').eq('user_id', user.id).maybeSingle();
    if (error || !data?.visible) return { error: 'Activa tu perfil público antes de compartir una inmersión.' };
  }
  const { error } = await supabase.from('dive_logs').update({
    published_at: publish ? dive.published_at || new Date().toISOString() : null,
    photos_public: publish && form.get('photos') === 'on',
    public_caption: publish ? caption : dive.public_caption,
  }).eq('id', id).is('deleting_at', null).select('id').single();
  if (error) return { error: 'No pudimos cambiar la visibilidad.' };
  redirect(`/cuenta/bitacora/${id}?publicacion=${publish ? 'publicada' : 'privada'}`);
}
