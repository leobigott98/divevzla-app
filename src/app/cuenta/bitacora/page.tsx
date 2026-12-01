import Link from 'next/link';
import { Clock3, MapPin, Plus, Waves } from 'lucide-react';
import { getDiveLogContext, type DiveLog } from '@/lib/dive-log';
import { PageBanner } from '../../components/PageBanner';

export const metadata = { title: 'Bitácora privada | Dive Vzla' };

type HistoryEntry = Pick<DiveLog, 'id' | 'dive_date' | 'site_name' | 'depth_m' | 'duration_min' | 'deleting_at' | 'published_at'>;

export default async function DiveLogPage() {
  const { supabase, user } = await getDiveLogContext();
  const { data, error } = await supabase.from('dive_logs').select('id,dive_date,site_name,depth_m,duration_min,deleting_at,published_at')
    .eq('user_id', user.id).order('dive_date', { ascending: false }).order('created_at', { ascending: false }).returns<HistoryEntry[]>();
  const active = (data || []).filter(dive => !dive.deleting_at);
  const stats = [
    { value: active.length, label: 'Inmersiones registradas', icon: Waves },
    { value: new Set(active.map(dive => dive.site_name.toLocaleLowerCase('es'))).size, label: 'Sitios registrados', icon: MapPin },
    { value: active.reduce((total, dive) => total + dive.duration_min, 0), label: 'Minutos bajo el agua', icon: Clock3 },
  ];

  return (
    <main className="min-h-screen bg-slate-50">
      <PageBanner title="Mi bitácora privada" subtitle="Tu historial de buceo, con las notas y fotos de cada inmersión." image="/images/catalog/buceo.jpg" back={{ href: '/cuenta', label: 'Mi cuenta' }}>
        <Link href="/cuenta/bitacora/nueva" className="inline-flex items-center gap-2 rounded-md bg-yellow-400 px-4 py-2 font-semibold text-slate-950"><Plus size={18} />Registrar inmersión</Link>
      </PageBanner>
      <div className="mx-auto max-w-6xl space-y-7 px-5 pb-12 sm:px-9">
        {!error && <dl className="relative -mt-7 grid gap-3 sm:grid-cols-3">
          {stats.map(({ value, label, icon: Icon }) => <div key={label} className="rounded-2xl border bg-white p-5 shadow-sm"><dt className="flex items-center gap-2 text-sm text-slate-600"><Icon size={16} className="text-blue-700" />{label}</dt><dd className="mt-2 text-3xl font-bold">{value}</dd></div>)}
        </dl>}
        <section className="space-y-4 pt-2">
          <h2 className="text-2xl font-bold">Historial de inmersiones</h2>
          {error ? <p role="alert">No pudimos cargar la bitácora. Intenta de nuevo.</p> : data?.length ? (
            <ul className="grid gap-3 sm:grid-cols-2">{data.map(dive => (
              <li key={dive.id} className="rounded-xl border bg-white p-5">
                <div className="flex items-start justify-between gap-3">
                  <Link className="font-semibold text-blue-700 underline" href={`/cuenta/bitacora/${dive.id}`}>{dive.site_name}</Link>
                  <span className="shrink-0 rounded-full bg-slate-100 px-2 py-1 text-xs">{dive.deleting_at ? 'Eliminación pendiente' : dive.published_at ? 'Compartida' : 'Privada'}</span>
                </div>
                <p className="mt-2 text-sm text-slate-600"><time dateTime={dive.dive_date}>{dive.dive_date.split('-').reverse().join('/')}</time> · {dive.depth_m} m · {dive.duration_min} min</p>
              </li>
            ))}</ul>
          ) : <div className="rounded-2xl border border-dashed bg-white p-8 text-slate-700"><Waves className="mb-3 text-blue-700" /><p>Todavía no has registrado ninguna inmersión.</p><Link className="mt-3 inline-block font-medium text-blue-700 underline" href="/sitios">Explorar sitios de buceo</Link></div>}
        </section>
      </div>
    </main>
  );
}
