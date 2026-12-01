import App from './App';
import { getDivingCatalog } from '@/lib/diving-catalog';
import { getSupabase } from '@/lib/supabase/server';

export default async function Home({ searchParams }: { searchParams: Promise<{ auth?: string }> }) {
  const params = await searchParams;
  const supabase = await getSupabase();
  const [{ data: { user } }, catalog] = await Promise.all([supabase.auth.getUser(), getDivingCatalog()]);

  return <App signedIn={Boolean(user)} authStatus={params.auth} {...catalog} />;
}

