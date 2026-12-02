import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { areas, getAccount } from '@/lib/account';
import { secondary, Workspace } from '../../components/BusinessWorkspace';

const adminLinks = {
  aliados: 'Revisar fichas de aliados', contactos: 'Cargos por contacto', publicidad: 'Campañas publicitarias',
  catalogo: 'Catálogo y eventos', pedidos: 'Solicitudes de compra', moderacion: 'Moderar comentarios',
};

export default async function AccountArea({ params }: { params: Promise<{ area: string }> }) {
  const { area } = await params;
  if (!Object.hasOwn(areas, area)) notFound();

  const section = areas[area as keyof typeof areas];
  const { profile } = await getAccount();
  if (!profile || !section.roles.includes(profile.role)) redirect('/cuenta?error=permisos');

  return (
    <Workspace title={section.title} back={{ href: '/cuenta', label: 'Mi cuenta' }}>
      {area === 'administracion'
        ? <nav aria-label="Administración" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {Object.entries(adminLinks).map(([path, label]) => <Link key={path} href={`/cuenta/administracion/${path}`} className={`${secondary} min-h-16`}>{label}</Link>)}
        </nav>
        : <p>Las herramientas de esta área se incorporarán en las próximas etapas.</p>}
    </Workspace>
  );
}
