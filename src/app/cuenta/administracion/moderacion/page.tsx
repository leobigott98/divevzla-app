import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Flag, MessageCircle } from 'lucide-react';
import { getAccount } from '@/lib/account';
import { getSupabase } from '@/lib/supabase/server';
import type { ModerationItem } from '@/lib/dive-interactions';
import { PageBanner } from '../../../components/PageBanner';
import { Button } from '../../../components/ui/button';
import { moderateDiveComment } from './actions';

export const metadata = { title: 'Moderación | Dive Vzla' };

export default async function ModerationPage({ searchParams }: { searchParams: Promise<{ estado?: string }> }) {
  const { profile } = await getAccount();
  if (profile?.role !== 'admin') redirect('/cuenta?error=permisos');

  const supabase = await getSupabase();
  const [{ data, error }, { estado }] = await Promise.all([supabase.rpc('get_dive_comment_reports'), searchParams]);
  const queue = (data || []) as ModerationItem[];
  const status = estado === 'retirado' ? 'Comentario retirado.'
    : estado === 'conservado' ? 'Reporte cerrado. El comentario se conserva.'
    : estado === 'revisado' ? 'El comentario ya fue revisado.'
    : estado === 'error' ? 'No pudimos guardar la decisión.' : null;

  return (
    <main className="min-h-screen bg-slate-50">
      <PageBanner title="Moderación de comentarios" subtitle="Revisa los reportes de la comunidad y decide si conservar o retirar el comentario." back={{ href: '/cuenta/administracion', label: 'Administración' }} />
      <div className="mx-auto max-w-5xl space-y-5 px-5 py-8 sm:px-9">
        {status && <p role={estado === 'error' ? 'alert' : 'status'} className="rounded-lg bg-blue-50 p-3 text-blue-900">{status}</p>}
        {error ? <p role="alert">No pudimos cargar los reportes.</p> : !queue.length ? (
          <div className="rounded-2xl border border-dashed bg-white p-8"><Flag className="mb-3 text-blue-700" /><h2 className="font-semibold">Sin reportes pendientes</h2></div>
        ) : (
          <ul className="space-y-4">{queue.map(item => (
            <li key={item.comment_id} className="space-y-4 rounded-2xl border bg-white p-5 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="inline-flex items-center gap-2 font-bold"><MessageCircle size={18} className="text-blue-700" />{item.site_name}</h2>
                <span className="rounded-full bg-amber-100 px-3 py-1 text-sm text-amber-900">{item.report_count} {item.report_count === 1 ? 'reporte' : 'reportes'}</span>
              </div>
              {item.handle && <Link href={`/buceadores/${item.handle}#${item.dive_id}`} className="inline-block text-sm text-blue-700 underline">Ver inmersión</Link>}
              <blockquote className="whitespace-pre-wrap break-words rounded-lg bg-slate-50 p-4 text-slate-800">{item.body}</blockquote>
              <div className="space-y-2"><h3 className="text-sm font-semibold">Motivos del reporte</h3><ul className="list-disc space-y-1 pl-5 text-sm text-slate-700">{item.reasons.map((reason, index) => <li key={index} className="whitespace-pre-wrap break-words">{reason}</li>)}</ul></div>
              <form action={moderateDiveComment.bind(null, item.comment_id)} className="flex flex-wrap gap-2">
                <Button name="decision" value="keep" variant="outline">Conservar comentario</Button>
                <Button name="decision" value="remove" variant="destructive">Retirar comentario</Button>
              </form>
            </li>
          ))}</ul>
        )}
      </div>
    </main>
  );
}
