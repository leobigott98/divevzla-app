import 'server-only';
import { getSupabase } from '@/lib/supabase/server';

export type PublicComment = {
  id: string;
  parent_id: string | null;
  removed: boolean;
  body: string | null;
  created_at: string;
  author_name: string | null;
  author_handle: string | null;
  own: boolean;
  reported: boolean;
};

export type InteractionSummary = {
  likes: number;
  liked: boolean;
  comment_count: number;
  comments: PublicComment[];
};

export async function getDiveInteractions(handle: string, ids: string[]) {
  const supabase = await getSupabase();
  const [{ data: { user } }, result] = await Promise.all([
    supabase.auth.getUser(),
    ids.length ? supabase.rpc('get_dive_interactions', { profile_handle: handle, dive_ids: ids }) : null,
  ]);
  return {
    signedIn: Boolean(user),
    interactions: result ? result.error ? null : result.data as Record<string, InteractionSummary> : {},
  };
}

export type ModerationItem = {
  comment_id: string;
  body: string;
  site_name: string;
  handle: string | null;
  dive_id: string;
  report_count: number;
  reasons: string[];
};
