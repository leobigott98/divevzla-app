import Link from 'next/link';
import { Eye, ShieldCheck } from 'lucide-react';
import { getAccount } from '@/lib/account';
import { getSupabase } from '@/lib/supabase/server';
import type { ProfileSettings } from '@/lib/diver-profile';
import { PageBanner } from '../../components/PageBanner';
import { ProfileForm } from './ProfileForm';

export const metadata = { title: 'Mi perfil de buceador | Dive Vzla' };

export default async function ProfileSettingsPage({ searchParams }: { searchParams: Promise<{ guardado?: string }> }) {
  const [{ user, profile }, { guardado }, supabase] = await Promise.all([getAccount(), searchParams, getSupabase()]);
  const { data, error } = await supabase.from('diver_profiles').select('handle,display_name,location,bio,visible').eq('user_id', user.id).maybeSingle<ProfileSettings>();
  return (
    <main className="min-h-screen bg-slate-50">
      <PageBanner title="Mi perfil de buceador" subtitle="Personaliza cómo te verá la comunidad cuando compartas una inmersión." back={{ href: '/cuenta', label: 'Mi cuenta' }} />
      <div className="mx-auto grid max-w-6xl gap-6 px-5 py-9 sm:px-9 lg:grid-cols-[1.5fr_1fr]">
        <section className="space-y-4 rounded-2xl border bg-white p-5 shadow-sm sm:p-7">
          <h2 className="text-2xl font-bold">Datos del perfil</h2>
          {guardado && <p role="status" className="text-green-700">Perfil guardado.</p>}
          {error ? <p role="alert">No pudimos cargar el perfil. Vuelve a intentarlo.</p> : <ProfileForm profile={data || undefined} accountName={profile?.display_name || ''} />}
        </section>
        <aside className="space-y-4">
          <section className="space-y-3 rounded-2xl border bg-white p-5">
            <Eye className="text-blue-700" />
            <h2 className="text-lg font-bold">Vista pública</h2>
            {data?.visible
              ? <Link className="text-blue-700 underline" href={`/buceadores/${data.handle}`}>Ver mi perfil público</Link>
              : <p className="text-sm text-slate-600">Tu perfil está oculto.</p>}
          </section>
          <section className="space-y-3 rounded-2xl bg-slate-900 p-5 text-white">
            <ShieldCheck className="text-cyan-300" /><h2 className="text-lg font-bold">Control de privacidad</h2>
            <p className="text-sm text-slate-200">Tus notas privadas y tu correo se quedan en tu cuenta. Tu perfil y sus estadísticas muestran solo las inmersiones que decidas compartir.</p>
          </section>
        </aside>
      </div>
    </main>
  );
}
