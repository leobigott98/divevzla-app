import 'server-only';
import { notFound } from 'next/navigation';
import { getAccount } from '@/lib/account';
import { getSupabase } from '@/lib/supabase/server';

export const PHOTO_BUCKET = 'dive-log-photos';
export const UUID = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i;
export const PHOTO_NAME = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}\.(jpg|png|webp)$/i;

export type DiveLog = {
  id: string;
  dive_date: string;
  site_slug: string | null;
  site_name: string;
  depth_m: number;
  duration_min: number;
  notes: string;
  deleting_at: string | null;
  published_at: string | null;
  photos_public: boolean;
  public_caption: string;
};

export async function getDiveLogContext() {
  const { user } = await getAccount();
  const supabase = await getSupabase();
  return { user, supabase };
}

export async function getDiveLog(id: string) {
  if (!UUID.test(id)) notFound();
  const { user, supabase } = await getDiveLogContext();
  const { data, error } = await supabase.from('dive_logs').select('*').eq('id', id).eq('user_id', user.id).maybeSingle<DiveLog>();
  if (error) throw new Error('No se pudo leer la inmersión.');
  if (!data) notFound();
  return { user, supabase, dive: data };
}

export function photoFolder(userId: string, diveId: string) {
  return `${userId}/${diveId}`;
}
