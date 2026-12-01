'use server';

import { redirect } from 'next/navigation';
import { getAccount } from '@/lib/account';
import { UUID } from '@/lib/dive-log';
import { getSupabase } from '@/lib/supabase/server';

const moderationPath = '/cuenta/administracion/moderacion';

export async function moderateDiveComment(commentId: string, data: FormData) {
  const { profile } = await getAccount();
  if (profile?.role !== 'admin') redirect('/cuenta?error=permisos');

  const decision = data.get('decision');
  if (!UUID.test(commentId) || (decision !== 'keep' && decision !== 'remove')) redirect(moderationPath + '?estado=error');
  const supabase = await getSupabase();
  const { error } = await supabase.rpc('moderate_dive_comment', { target_comment: commentId, decision });
  const status = error?.code === 'P0002' ? 'revisado' : error ? 'error' : decision === 'remove' ? 'retirado' : 'conservado';
  redirect(moderationPath + '?estado=' + status);
}
