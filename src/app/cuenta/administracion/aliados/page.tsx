import Link from 'next/link';
import { caracasDate, organizationKinds, revisionStatuses } from '@/lib/business';
import { requireDiveAdmin } from '@/lib/business-server';
import type { Revision } from '@/lib/partner';
import { getSupabase } from '@/lib/supabase/server';
import { DataUnavailable, Field, input, panel, primary, secondary, Status, Workspace } from '../../../components/BusinessWorkspace';
import { reviewPartner } from '../../aliados/actions';

const path = '/cuenta/administracion/aliados';
const messages = {
  revisada: 'La solicitud ya fue revisada.', aprobada: 'Aprobaste y publicaste la ficha.', devuelta: 'Devolviste la ficha al aliado.',
  verificar: 'Verifica que el solicitante representa a la organización de la ficha existente.',
  ocupada: 'Ya existe una organización con esa ficha. Revisa a quién corresponde antes de aprobar.',
  datos: 'Agrega un motivo si devuelves la ficha.', error: 'No pudimos guardar la decisión.',
};

export default async function ReviewPage({ searchParams }: { searchParams: Promise<{ estado?: string; historial?: string }> }) {
  await requireDiveAdmin();
  const [{ estado, historial }, database] = await Promise.all([searchParams, getSupabase()]);
  const history = historial === 'si';
  const { data, error } = await database.from('partner_revisions')
    .select('id,organization_id,status,kind,name,location,specialty,instagram,phone,whatsapp,email,website,logo_path,destination_slug,claim_slug,review_note,created_at,reviewed_at')
    .filter('status', history ? 'neq' : 'eq', 'pending').order(history ? 'reviewed_at' : 'created_at', { ascending: history ? false : true });
  const { data: contexts } = data?.length && !history
    ? await database.rpc('partner_review_context', { request_ids: data.map(row => row.id) }) : { data: [] };
  const byId = new Map<string, { author_email: string | null; published_slug: string | null }>(
    (contexts ?? []).map((row: { revision_id: string; author_email: string | null; published_slug: string | null }) => [row.revision_id, row]),
  );

  return <Workspace title="Revisión de aliados" back={{ label: 'Administración', href: '/cuenta/administracion' }}>
    <div className="flex flex-wrap gap-2">
      <Link href={path} aria-current={!history ? 'page' : undefined} className={history ? secondary : primary}>Por revisar</Link>
      <Link href={path + '?historial=si'} aria-current={history ? 'page' : undefined} className={history ? primary : secondary}>Historial</Link>
    </div>
    <Status code={estado} messages={messages} />
    {error ? <DataUnavailable /> : data.length === 0 ? <p className={panel}>{history ? 'Todavía no hay revisiones.' : 'No hay fichas pendientes.'}</p> :
      (data as Revision[]).map(revision => <article key={revision.id} className={panel}>
        <div>
          <h2 className="text-xl font-bold">{revision.name}</h2>
          <p className="text-sm text-slate-600">{organizationKinds[revision.kind]} · {revisionStatuses[revision.status]} · {caracasDate(revision.reviewed_at ?? revision.created_at)}</p>
        </div>
        <p className="whitespace-pre-wrap">{revision.specialty}</p>
        <dl className="grid gap-3 text-sm sm:grid-cols-2">
          {Object.entries({
            Ubicación: revision.location, Destino: revision.destination_slug, Instagram: revision.instagram, Teléfono: revision.phone,
            WhatsApp: revision.whatsapp, Correo: revision.email, Web: revision.website, Logo: revision.logo_path,
          }).map(([label, value]) => value && <div key={label} className="break-words"><dt className="font-semibold">{label}</dt><dd>{value}</dd></div>)}
        </dl>
        {byId.get(revision.id)?.author_email && <p className="break-all text-sm">Cuenta solicitante <strong>{byId.get(revision.id)?.author_email}</strong></p>}
        {byId.get(revision.id)?.published_slug && <Link className="block text-blue-700 underline"
          href={`/directorio/${byId.get(revision.id)?.published_slug}`}>Comparar con la ficha vigente</Link>}
        {revision.claim_slug && <p>Ficha solicitada <Link className="text-blue-700 underline" href={`/directorio/${revision.claim_slug}`}>{revision.claim_slug}</Link></p>}
        {revision.status === 'pending' ? <form action={reviewPartner.bind(null, revision.id)} className="space-y-3 border-t pt-4">
          <Field label="Comentario para el aliado"><textarea name="note" className={input} maxLength={500} rows={2} /></Field>
          {revision.claim_slug && <label className="flex items-start gap-2 text-sm"><input name="verified" type="checkbox" className="mt-1" /> Verifiqué que el solicitante representa a la organización de la ficha existente.</label>}
          <div className="flex flex-wrap gap-2">
            <button name="decision" value="approved" className={primary}>Aprobar y publicar</button>
            <button name="decision" value="rejected" className={secondary}>Devolver la ficha</button>
          </div>
        </form> : revision.review_note && <p className="whitespace-pre-wrap rounded-lg bg-slate-50 p-3 text-sm">{revision.review_note}</p>}
      </article>)}
  </Workspace>;
}
