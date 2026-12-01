import Link from 'next/link';
import { getDiveLogContext, type DiveLog } from '@/lib/dive-log';

export const metadata = { title: 'Bitácora privada | Dive Vzla' };

export default async function DiveLogPage() {
  const { supabase, user } = await getDiveLogContext();
  const { data, error } = await supabase.from('dive_logs').select('id,dive_date,site_name,depth_m,duration_min,deleting_at')
    .eq('user_id', user.id).order('dive_date', { ascending: false }).order('created_at', { ascending: false }).returns<DiveLog[]>();

  return (
    <main className="mx-auto max-w-3xl space-y-6 px-5 py-12">
      <Link href="/cuenta" className="text-blue-700 underline">Mi cuenta</Link>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-bold">Mi bitácora privada</h1>
        <Link href="/cuenta/bitacora/nueva" className="rounded-md bg-blue-700 px-4 py-2 font-medium text-white">Registrar inmersión</Link>
      </div>
      {error ? <p role="alert">No pudimos cargar la bitácora. Intenta de nuevo.</p> : (data?.length ? (
        <ul className="space-y-3">
          {data.map(dive => (
            <li key={dive.id} className="rounded-lg border p-4">
              <Link className="font-semibold text-blue-700 underline" href={`/cuenta/bitacora/${dive.id}`}>{dive.site_name}</Link>
              <p className="mt-1 text-sm text-slate-600"><time dateTime={dive.dive_date}>{dive.dive_date.split('-').reverse().join('/')}</time> · {dive.depth_m} m · {dive.duration_min} min</p>
              {dive.deleting_at && <p className="mt-1 text-sm text-amber-800">Eliminación pendiente</p>}
            </li>
          ))}
        </ul>
      ) : <p>Todavía no has registrado ninguna inmersión.</p>)}
    </main>
  );
}
