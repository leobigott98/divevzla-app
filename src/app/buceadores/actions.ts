'use server';

import { revalidatePath } from 'next/cache';
import { getSupabase } from '@/lib/supabase/server';
import { HANDLE } from '@/lib/diver-profile';
import { UUID } from '@/lib/dive-log';

type Result = { error?: string; message?: string };

export async function changeDiveInteraction(handle: string, diveId: string, _state: Result, form: FormData): Promise<Result> {
  const mode = String(form.get('mode') || '');
  const commentId = String(form.get('commentId') || '');
  const content = String(form.get('content') || '').trim();
  if (!HANDLE.test(handle) || !UUID.test(diveId) || !['like', 'unlike', 'comment', 'reply', 'report'].includes(mode)) {
    return { error: 'No se pudo identificar la interacción.' };
  }
  if (mode === 'report' && (!UUID.test(commentId) || content.length < 5 || content.length > 500)) {
    return { error: 'Indica un motivo de entre 5 y 500 caracteres.' };
  }
  if (mode === 'reply' && !UUID.test(commentId)) return { error: 'No se encontró el comentario al que quieres responder.' };
  if ((mode === 'comment' || mode === 'reply') && (content.length < 1 || content.length > 1000)) {
    return { error: 'Escribe un comentario de hasta 1000 caracteres.' };
  }

  const supabase = await getSupabase();
  const { error } = await supabase.rpc('change_dive_interaction', {
    target_dive: diveId,
    interaction: mode,
    target_comment: mode === 'report' || mode === 'reply' ? commentId : null,
    content: content || null,
  });
  if (error?.code === 'P0002') return { error: 'La inmersión o el comentario ya no están disponibles.' };
  if (error?.code === '42501' || error?.code === 'PGRST301') return { error: 'Inicia sesión para continuar.' };
  if (error) return { error: 'No pudimos guardar el cambio. Intenta de nuevo.' };

  revalidatePath(`/buceadores/${handle}`);
  if (mode === 'report') return { message: 'Reporte enviado al equipo de moderación.' };
  if (mode === 'comment') return { message: 'Comentario publicado.' };
  if (mode === 'reply') return { message: 'Respuesta publicada.' };
  return {};
}
