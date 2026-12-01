import 'server-only';
import { createClient } from '@supabase/supabase-js';
import { PHOTO_NAME, UUID } from '@/lib/dive-log';

export const HANDLE = /^[a-z0-9][a-z0-9-]{2,29}$/;

export type ProfileSettings = {
  handle: string;
  display_name: string;
  location: string;
  bio: string;
  visible: boolean;
};

export type PublicDiver = Omit<ProfileSettings, 'visible'> & {
  dive_count: number;
  site_count: number;
  duration_min: number;
  dives: {
    id: string;
    dive_date: string;
    site_slug: string | null;
    site_name: string;
    depth_m: number;
    duration_min: number;
    caption: string;
    photos: string[];
  }[];
};

export function getPublicSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) throw new Error('Falta configurar Supabase.');
  return createClient(url, key, {
    auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false },
    global: { fetch: (input, init) => fetch(input, { ...init, cache: 'no-store' }) },
  });
}

export async function getPublicDiver(handle: string) {
  if (!HANDLE.test(handle)) return null;
  const { data, error } = await getPublicSupabase().rpc('get_public_diver', { profile_handle: handle });
  if (error) throw new Error('No se pudo cargar el perfil público.');
  return data as PublicDiver | null;
}

export function validPublicPhoto(handle: string, id: string, name: string) {
  return HANDLE.test(handle) && UUID.test(id) && PHOTO_NAME.test(name);
}
