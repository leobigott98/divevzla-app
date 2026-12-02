import Link from 'next/link';
import { getCurrentAccount } from '@/lib/account';
import { caracasDate, revisionStatuses } from '@/lib/business';
import { getBaseDirectory } from '@/lib/dive-directory';
import { getDivingCatalog } from '@/lib/diving-catalog';
import type { Organization, Revision } from '@/lib/partner';
import { getSupabase } from '@/lib/supabase/server';
import { DataUnavailable, panel, primary, secondary, Status, Workspace } from '../../components/BusinessWorkspace';
import { PartnerForm } from './PartnerForm';

const messages = {
  enviada: 'Enviamos tu ficha a revisión.',
  pendiente: 'Tu organización ya tiene una ficha en revisión.',
  datos: 'Revisa los datos de la ficha y agrega al menos un canal de contacto válido.',
  configuracion: 'El registro de aliados aún no está habilitado en este entorno.',
  error: 'No pudimos enviar la ficha. Intenta de nuevo.',
};

export default async function PartnersPage({ searchParams }: { searchParams: Promise<{ estado?: string }> }) {
  const account = await getCurrentAccount();
  if (!account) return <Workspace title="Únete como aliado" back={{ label: 'Directorio', href: '/directorio' }}>
    <section className={panel}>
      <h2 className="text-xl font-bold">Registra tu centro de buceo o tienda</h2>
      <p>Usa tu cuenta de Dive Vzla y envía la ficha de tu organización. El equipo revisará la solicitud antes de publicarla.</p>
      <div className="flex flex-wrap gap-2">
        <Link href="/?auth=signin&para=aliados" className={primary}>Iniciar sesión</Link>
        <Link href="/?auth=signup&para=aliados" className={secondary}>Crear cuenta</Link>
      </div>
    </section>
  </Workspace>;
  const [{ estado }, database] = await Promise.all([searchParams, getSupabase()]);
  const { data, error } = await database.rpc('my_partner_organizations');
  const organizations = (data ?? []) as Organization[];
  const { data: records, error: revisionsError } = organizations.length
    ? await database.from('partner_revisions')
      .select('id,organization_id,status,kind,name,location,specialty,instagram,phone,whatsapp,email,website,logo_path,destination_slug,claim_slug,review_note,created_at,reviewed_at')
      .in('organization_id', organizations.map(org => org.id)).order('created_at', { ascending: false })
    : { data: [], error: null };
  const revisions = (records ?? []) as Revision[];
  const schemaPending = [error?.code, revisionsError?.code].some(code =>
    code && ['PGRST202', 'PGRST205', '42883', '42P01'].includes(code));
  const allowEdit = !organizations.length || organizations.some(org => !revisions.some(r => r.organization_id === org.id && r.status === 'pending'));
  const allowClaim = !organizations.length || organizations.some(org => !revisions.some(r => r.organization_id === org.id && ['pending', 'approved'].includes(r.status)));
  const [catalog, directory] = await Promise.all([
    allowEdit && !error && !revisionsError ? getDivingCatalog().catch(() => null) : null,
    allowClaim && !error && !revisionsError ? getBaseDirectory().catch(() => undefined) : undefined,
  ]);

  return <Workspace title="Portal de aliados" back={{ label: 'Mi cuenta', href: '/cuenta' }}>
    <Status code={estado} messages={messages} />
    {schemaPending ? <section className={panel} role="status">
      <h2 className="text-xl font-bold">Registro de aliados pendiente de habilitación</h2>
      <p>Tu cuenta ya está creada. El equipo debe habilitar el portal en la base de datos para recibir solicitudes de organizaciones.</p>
    </section> : error || revisionsError ? <DataUnavailable /> : <>
      {!organizations.length && <p className={`${panel} text-sm text-slate-700`}>Envía la ficha desde tu cuenta actual. Tu organización aparecerá en el directorio cuando el equipo de Dive Vzla la apruebe.</p>}
      {organizations.length === 0 && <PartnerForm organization={null} destinations={catalog?.destinations ?? []} directory={directory} />}
      {organizations.map(organization => {
        const history = revisions.filter(r => r.organization_id === organization.id);
        const latest = history[0];
        const published = history.some(r => r.status === 'approved');
        return <div key={organization.id} className="space-y-5">
          <section className={panel}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-xl font-bold">{latest?.name ?? 'Mi organización'}</h2>
              {published && <Link href={`/directorio/${organization.slug}`} className={secondary}>Ver ficha pública</Link>}
            </div>
            {latest?.status === 'pending' && <p className="text-sm text-slate-700">Tu solicitud está en revisión. {published && 'La ficha vigente sigue publicada.'}</p>}
            {history.length > 0 && <details open={latest?.status === 'rejected'}>
              <summary className="cursor-pointer font-semibold">Historial de revisiones</summary>
              <ul className="mt-3 divide-y divide-slate-200">{history.map(revision => <li key={revision.id} className="py-2 text-sm">
                <strong>{revisionStatuses[revision.status]}</strong> · {caracasDate(revision.reviewed_at ?? revision.created_at)}
                {revision.review_note && <p className="mt-1 whitespace-pre-wrap">{revision.review_note}</p>}
              </li>)}</ul>
            </details>}
          </section>
          {latest?.status !== 'pending' && <PartnerForm organization={organization.id}
            revision={latest} destinations={catalog?.destinations ?? []} directory={published ? undefined : directory} />}
        </div>;
      })}
      {organizations.length > 0 && <section className={panel}>
        <h2 className="text-xl font-bold">Actividad comercial</h2>
        <div className="flex flex-wrap gap-2">
          <Link href="/cuenta/aliados/contactos" className={secondary}>Clics de contacto</Link>
          <Link href="/cuenta/aliados/publicidad" className={secondary}>Campañas y gasto</Link>
        </div>
      </section>}
    </>}
  </Workspace>;
}
