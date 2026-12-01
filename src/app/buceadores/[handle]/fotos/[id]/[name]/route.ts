import { getPublicSupabase, validPublicPhoto } from '@/lib/diver-profile';
import { PHOTO_BUCKET } from '@/lib/dive-log';

export async function GET(_request: Request, { params }: { params: Promise<{ handle: string; id: string; name: string }> }) {
  const { handle, id, name } = await params;
  const headers = { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' };
  if (!validPublicPhoto(handle, id, name)) return new Response(null, { status: 404, headers });

  try {
    const supabase = getPublicSupabase();
    const { data: path, error: lookupError } = await supabase.rpc('get_published_dive_photo_path', { profile_handle: handle, dive_id: id, filename: name });
    if (lookupError) return new Response(null, { status: 503, headers });
    if (typeof path !== 'string') return new Response(null, { status: 404, headers });
    const { data: photo } = await supabase.storage.from(PHOTO_BUCKET).download(path);
    if (!photo || !['image/jpeg', 'image/png', 'image/webp'].includes(photo.type)) return new Response(null, { status: 404, headers });
    return new Response(photo, { headers: { ...headers, 'Content-Type': photo.type } });
  } catch {
    return new Response(null, { status: 503, headers });
  }
}
