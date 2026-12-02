import { notFound } from 'next/navigation';
import { requireDiveAdmin } from '@/lib/business-server';
import { Status, Workspace } from '../../../components/BusinessWorkspace';
import { CampaignSettings, ContactSettings } from '../CommercialSettings';
import { CatalogManagement, OrderManagement } from '../ShopManagement';

const sections = {
  contactos: 'Cargos por contacto', publicidad: 'Campañas publicitarias',
  catalogo: 'Catálogo y eventos', pedidos: 'Solicitudes de compra',
};
const messages = {
  guardado: 'Guardamos los cambios.', datos: 'Revisa los campos e intenta de nuevo.', error: 'No pudimos guardar los cambios.',
  contrato: 'La campaña ya registró actividad. Conserva su tarifa, modelo, moneda y aliado.',
  slug: 'Ya hay un artículo con ese identificador.',
  inventario: 'El inventario cambió mientras editabas. Revisa las unidades disponibles y vuelve a guardar.',
  datosVariante: 'Indica un color o talla y revisa el precio y las unidades de la variante.',
  varianteDuplicada: 'Ya existe una variante con esa combinación de color y talla.',
  varianteEnPedido: 'Esta variante figura en un pedido. Crea otra variante para ofrecer un color o una talla distintos.',
  monedaVariante: 'La moneda se conserva mientras el producto tenga variantes asociadas.',
  agotado: 'La solicitud no se pudo confirmar por falta de unidades o porque el evento ya pasó.',
  correo: 'Procesamos los correos pendientes que estaban disponibles para reintento.',
  correoConfig: 'Falta configurar el servicio de correo de Dive Vzla.',
  correoError: 'Al menos un correo quedó pendiente. Revisa el detalle del pedido.',
};

export default async function AdminSection({ params, searchParams }: {
  params: Promise<{ section: string }>;
  searchParams: Promise<{ estado?: string; mes?: string; referencia?: string; filtro?: string; producto?: string }>;
}) {
  await requireDiveAdmin();
  const [{ section }, query] = await Promise.all([params, searchParams]);
  if (!Object.hasOwn(sections, section)) notFound();
  return <Workspace title={sections[section as keyof typeof sections]} back={{ label: 'Administración', href: '/cuenta/administracion' }}>
    <Status code={query.estado} messages={messages} />
    {section === 'contactos' && <ContactSettings month={query.mes} />}
    {section === 'publicidad' && <CampaignSettings month={query.mes} />}
    {section === 'catalogo' && <CatalogManagement selected={query.producto} />}
    {section === 'pedidos' && <OrderManagement reference={query.referencia} status={query.filtro} />}
  </Workspace>;
}
