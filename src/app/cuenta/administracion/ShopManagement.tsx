import Link from 'next/link';
import { caracasDate, currencies, money, orderStatuses, storeKinds, uuidPattern, type Currency, type StoreItem } from '@/lib/business';
import { caracasInput } from '@/lib/business-server';
import { getSupabase } from '@/lib/supabase/server';
import { getProducts, type Product } from '@/lib/merchandise';
import { DataUnavailable, Field, input, panel, primary, secondary } from '../../components/BusinessWorkspace';
import { changeOrderStatus, retryOrderEmails, saveStoreItem, saveStoreVariant } from './actions';

function ItemForm({ kind, item, preset }: { kind: StoreItem['kind']; item?: StoreItem; preset?: Product }) {
  return <form action={saveStoreItem.bind(null, item?.id ?? null)} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
    <input name="kind" type="hidden" value={kind} />
    {item && <input name="original_stock" type="hidden" value={item.stock ?? ''} />}
    <Field label={kind === 'ticket' ? 'Nombre del evento o entrada' : 'Nombre del producto'}>
      <input name="name" required minLength={2} maxLength={120} className={input} defaultValue={item?.name ?? preset?.name} />
    </Field>
    <Field label="Identificador (ej. expo-dive-general)">
      <input name="slug" className={input} maxLength={120} pattern="[a-z0-9]+(?:-[a-z0-9]+)*" required defaultValue={item?.slug ?? preset?.slug} />
    </Field>
    <Field label="Imagen (URL HTTPS)"><input name="image_url" type="url" className={input} maxLength={500} defaultValue={item?.image_url ?? ''} /></Field>
    <div className="sm:col-span-2 lg:col-span-3">
      <Field label="Descripción"><textarea className={input} name="description" maxLength={3000} rows={3} defaultValue={item?.description ?? preset?.description} /></Field>
    </div>
    <Field label={kind === 'product' ? 'Precio base' : 'Precio por unidad'}><input name="price" inputMode="decimal" className={input} required defaultValue={item && item.price_minor / 100} /></Field>
    <Field label="Moneda"><select name="currency" className={input} defaultValue={item?.currency ?? 'USD'}>
      {Object.keys(currencies).map(key => <option key={key}>{key}</option>)}
    </select></Field>
    <Field label={kind === 'ticket' ? 'Cupos disponibles' : 'Unidades disponibles (opcional)'}>
      <input name="stock" type="number" min={0} max={1000000} className={input} required={kind === 'ticket'} defaultValue={item?.stock ?? ''} />
    </Field>
    {kind === 'ticket' && <>
      <Field label="Fecha del evento (hora de Caracas)"><input name="event_at" type="datetime-local" className={input} required defaultValue={caracasInput(item?.event_at)} /></Field>
      <Field label="Lugar"><input name="location" maxLength={180} className={input} required defaultValue={item?.location ?? ''} /></Field>
    </>}
    {kind === 'product' && <label className="flex items-center gap-2 text-sm font-medium sm:col-span-2 lg:col-span-3">
      <input name="uses_variants" type="checkbox" defaultChecked={item?.uses_variants} />
      Vender por color o talla. Cada variante tendrá su propio precio e inventario.
    </label>}
    <div className="flex flex-wrap items-center gap-3 sm:col-span-2 lg:col-span-3">
      <label className="flex gap-2"><input type="checkbox" name="published" defaultChecked={item?.published} />Publicar</label>
      <button className={primary}>{item ? 'Guardar cambios' : kind === 'product' ? 'Crear producto' : 'Crear entrada'}</button>
    </div>
  </form>;
}

function VariantForm({ product, variant }: { product: StoreItem; variant?: StoreItem }) {
  return <form action={saveStoreVariant.bind(null, product.id, variant?.id ?? null)} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
    {variant && <input type="hidden" name="original_stock" value={variant.stock ?? ''} />}
    <Field label="Color"><input name="color" className={input} maxLength={60} defaultValue={variant?.color ?? ''} /></Field>
    <Field label="Talla"><input name="size" className={input} maxLength={40} defaultValue={variant?.size ?? ''} /></Field>
    <Field label="Código del color (opcional)"><input name="color_hex" className={input} placeholder="#0050A0"
      pattern="#[a-fA-F0-9]{6}" defaultValue={variant?.color_hex ?? ''} /></Field>
    <Field label={`Precio por unidad (${product.currency})`}><input name="price" className={input} inputMode="decimal" required defaultValue={(variant ?? product).price_minor / 100} /></Field>
    <Field label="Unidades disponibles (opcional)"><input name="stock" className={input} type="number" min={0} max={1000000} defaultValue={variant?.stock ?? ''} /></Field>
    <Field label="Imagen de la variante (URL HTTPS)"><input name="image_url" className={input} type="url" maxLength={500} defaultValue={variant?.image_url ?? ''} /></Field>
    <div className="flex flex-wrap items-center gap-3 sm:col-span-2 lg:col-span-3">
      <label className="flex gap-2 text-sm"><input name="published" type="checkbox" defaultChecked={variant?.published} />Variante visible</label>
      <button className={primary}>{variant ? 'Guardar variante' : 'Crear variante'}</button>
    </div>
  </form>;
}

export async function CatalogManagement({ selected }: { selected?: string }) {
  const database = await getSupabase();
  const { data, error } = await database.from('store_items').select('*').order('created_at', { ascending: false });
  if (error?.code === 'PGRST205' || error?.code === '42P01') return <p className={panel} role="status">
    Aplica las migraciones de comercio en Supabase para administrar productos, variantes y entradas.
  </p>;
  if (error) return <DataUnavailable />;
  const items = data as StoreItem[];
  const parents = items.filter(item => !item.parent_id);
  const registered = new Set(parents.map(item => item.slug));
  const templates = getProducts([]).filter(product => !registered.has(product.slug));
  const preset = templates.find(product => product.slug === selected);
  return <section className={panel}>
    <h2 className="text-xl font-bold">Productos y entradas</h2>
    <p className="text-sm text-slate-700">El inventario y los cupos se descuentan cuando el equipo confirma una solicitud.</p>
    {!!templates.length && <details className="rounded-lg border border-blue-200 bg-blue-50 p-3" open={!!preset}>
      <summary className="cursor-pointer font-semibold">Configurar un producto con fotos de Dive Vzla</summary>
      <div className="mt-3 flex flex-wrap gap-2">
        {templates.map(product => <Link key={product.slug} className={secondary}
          href={`/cuenta/administracion/catalogo?producto=${product.slug}`}>{product.name}</Link>)}
      </div>
    </details>}
    {(Object.keys(storeKinds) as StoreItem['kind'][]).map(kind => <details key={kind} className="rounded-lg border p-3" open={kind === 'product' && !!preset}>
      <summary className="cursor-pointer font-semibold">{kind === 'product' ? 'Nuevo producto' : 'Nueva entrada'}</summary>
      <div className="mt-4"><ItemForm key={kind === 'product' ? preset?.slug ?? kind : kind} kind={kind} preset={kind === 'product' ? preset : undefined} /></div>
    </details>)}
    {parents.map(item => <details key={item.id} className="rounded-lg border p-3" open={item.slug === selected}>
      <summary className="cursor-pointer font-semibold">{item.name} · {storeKinds[item.kind]} · {item.published ? 'Publicado' : 'Borrador'}</summary>
      <div className="mt-4"><ItemForm kind={item.kind} item={item} /></div>
      {item.uses_variants && <section className="mt-5 space-y-3 border-t border-slate-200 pt-4">
        <h3 className="text-lg font-bold">Variantes de {item.name}</h3>
        <details className="rounded-lg border border-slate-200 p-3">
          <summary className="cursor-pointer font-semibold">Nueva variante</summary>
          <div className="mt-3"><VariantForm product={item} /></div>
        </details>
        {items.filter(variant => variant.parent_id === item.id).map(variant => <details key={variant.id} className="rounded-lg border border-slate-200 p-3">
          <summary className="cursor-pointer font-semibold">
            {[variant.color, variant.size].filter(Boolean).join(' / ')} · {money(variant.price_minor / 100, variant.currency)} · {variant.published ? 'Visible' : 'Oculta'}
          </summary>
          <div className="mt-3"><VariantForm product={item} variant={variant} /></div>
        </details>)}
      </section>}
    </details>)}
  </section>;
}

type Status = keyof typeof orderStatuses;
type Order = {
  id: string; buyer_name: string; buyer_email: string; buyer_phone: string; notes: string;
  status: Status; currency: Currency; total_minor: number; created_at: string;
  store_order_items: { item_id: string; name: string; quantity: number; price_minor: number; event_at: string | null; location: string | null }[];
  store_email_outbox: { recipient: 'buyer' | 'team'; sent_at: string | null; attempts: number; last_error: string | null }[];
  store_order_history: { id: number; status: Status; created_at: string }[];
};

const transitions: Record<Status, Status[]> = {
  requested: ['confirmed', 'cancelled'], confirmed: ['completed', 'cancelled'], completed: [], cancelled: [],
};
const transitionLabels = { confirmed: 'Confirmar', completed: 'Marcar completada', cancelled: 'Cancelar' };

export async function OrderManagement({ reference, status }: { reference?: string; status?: string }) {
  const database = await getSupabase();
  const filteredStatus = status && Object.hasOwn(orderStatuses, status) ? status : '';
  let query = database.from('store_orders').select(`
    id,buyer_name,buyer_email,buyer_phone,notes,status,currency,total_minor,created_at,
    store_order_items(item_id,name,quantity,price_minor,event_at,location),
    store_email_outbox(recipient,sent_at,attempts,last_error),
    store_order_history(id,status,created_at)
  `).order('created_at', { ascending: false }).limit(75);
  if (reference && uuidPattern.test(reference)) query = query.eq('id', reference);
  else if (filteredStatus) query = query.eq('status', filteredStatus);
  const { data, error } = await query;
  const orders = (data ?? []) as Order[];
  return <>
    <section className={panel}>
      <h2 className="text-xl font-bold">Buscar solicitudes</h2>
      <form className="flex flex-wrap items-end gap-3">
        <Field label="Referencia"><input name="referencia" maxLength={36} className={input} defaultValue={reference} /></Field>
        <Field label="Estado"><select name="filtro" className={input} defaultValue={filteredStatus}>
          <option value="">Todos</option>
          {Object.entries(orderStatuses).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
        </select></Field>
        <button className={secondary}>Buscar</button>
      </form>
      {reference && !uuidPattern.test(reference) && <p role="alert" className="text-red-800">Escribe una referencia completa.</p>}
      {orders.length === 75 && <p className="text-sm text-slate-700">Se muestran las 75 solicitudes más recientes de la selección.</p>}
    </section>
    {error ? <DataUnavailable /> : !orders.length ? <p className={panel}>No hay solicitudes para esta búsqueda.</p> :
      orders.map(order => <article className={panel} key={order.id}>
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div><h2 className="text-xl font-bold">{order.buyer_name}</h2>
            <p className="break-all text-sm text-slate-600">{caracasDate(order.created_at)} · {order.id}</p></div>
          <p className="rounded-lg bg-blue-50 px-3 py-1 text-sm font-semibold text-blue-900">{orderStatuses[order.status]}</p>
        </div>
        <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
          <a className="break-all text-blue-800 underline" href={`mailto:${encodeURIComponent(order.buyer_email)}`}>{order.buyer_email}</a>
          <a className="text-blue-800 underline" href={`tel:${order.buyer_phone.replace(/[^+0-9]/g, '')}`}>{order.buyer_phone}</a>
        </div>
        {order.notes && <p className="whitespace-pre-wrap text-sm">{order.notes}</p>}
        <ul className="divide-y">
          {order.store_order_items.map(line => <li key={line.item_id} className="flex flex-wrap justify-between gap-2 py-2 text-sm">
            <span>{line.quantity} × {line.name}
              {line.event_at && <span className="block text-slate-600">{caracasDate(line.event_at)} · {line.location}</span>}
            </span>
            <span className="font-semibold">{money(line.price_minor * line.quantity / 100, order.currency)}</span>
          </li>)}
        </ul>
        <p className="font-bold">Total {money(Number(order.total_minor) / 100, order.currency)}</p>
        {!!transitions[order.status].length && <form action={changeOrderStatus.bind(null, order.id)} className="flex flex-wrap gap-2">
          {transitions[order.status].map(status => <button key={status} className={status === 'cancelled' ? secondary : primary}
            name="status" value={status}>{transitionLabels[status as keyof typeof transitionLabels]}</button>)}
        </form>}
        <details className="border-t pt-3">
          <summary className="cursor-pointer font-semibold">Correos e historial</summary>
          <ul className="my-2 space-y-1 text-sm">{order.store_email_outbox.map(job => <li key={job.recipient}>
            {job.recipient === 'buyer' ? 'Comprador' : 'Dive Vzla'} · {job.sent_at ? `Aceptado para envío · ${caracasDate(job.sent_at)}` :
              job.attempts >= 10 ? 'Requiere reintento manual' : job.last_error ?? 'Pendiente'}
          </li>)}</ul>
          {order.store_email_outbox.some(job => !job.sent_at) && <form action={retryOrderEmails.bind(null, order.id)}>
            <button className={secondary}>Reintentar correos</button>
          </form>}
          <ul className="mt-2 space-y-1 text-sm text-slate-600">{[...order.store_order_history]
            .sort((a, b) => a.id - b.id).map(entry => <li key={entry.id}>{orderStatuses[entry.status]} · {caracasDate(entry.created_at)}</li>)}</ul>
        </details>
      </article>)}
  </>;
}
