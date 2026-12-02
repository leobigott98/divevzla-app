import { cache } from 'react';
import { redirect } from 'next/navigation';
import { getSupabase } from './supabase/server';

export const areas = {
  editorial: { title: 'Área editorial', roles: ['editor', 'admin'] },
  administracion: { title: 'Administración', roles: ['admin'] },
};

export const getCurrentAccount = cache(async () => {
  const supabase = await getSupabase();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const { data: profile, error } = await supabase.from('profiles')
    .select('display_name, role').eq('id', user.id).single();

  return { user, profile: error ? null : profile };
});

export async function getAccount() {
  const account = await getCurrentAccount();
  if (!account) redirect('/?auth=signin');
  return account;
}
