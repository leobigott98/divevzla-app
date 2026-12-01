import { cache } from 'react';
import { redirect } from 'next/navigation';
import { getSupabase } from './supabase/server';

export const areas = {
  aliados: { title: 'Portal de aliados', roles: ['partner', 'admin'] },
  editorial: { title: 'Área editorial', roles: ['editor', 'admin'] },
  administracion: { title: 'Administración', roles: ['admin'] },
};

export const getAccount = cache(async () => {
  const supabase = await getSupabase();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/?auth=signin');
  const { data: profile, error } = await supabase.from('profiles')
    .select('display_name, role').eq('id', user.id).single();

  return { user, profile: error ? null : profile };
});
