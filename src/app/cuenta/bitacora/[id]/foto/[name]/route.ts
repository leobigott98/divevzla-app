import { getDiveLog, PHOTO_BUCKET, PHOTO_NAME, photoFolder } from '@/lib/dive-log';

export async function GET(_request: Request, { params }: { params: Promise<{ id: string; name: string }> }) {
  const { id, name } = await params;
  if (!PHOTO_NAME.test(name)) return new Response(null, { status: 404 });
  const { supabase, user, dive } = await getDiveLog(id);
  if (dive.deleting_at) return new Response(null, { status: 404 });
  const { data, error } = await supabase.storage.from(PHOTO_BUCKET).download(`${photoFolder(user.id, id)}/${name}`);
  if (error || !data) return new Response(null, { status: 404 });

  return new Response(data, {
    headers: { 'Content-Type': data.type, 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff' },
  });
}
