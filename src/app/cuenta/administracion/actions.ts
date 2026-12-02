'use server';

import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { adFormats, adModels, contactChannels, currencies, httpsUrl, orderStatuses, placements, slugPattern, storeKinds, uuidPattern } from '@/lib/business';
import { decimal, field, integer, requiredDate, requireDiveAdmin } from '@/lib/business-server';
import { getSupabase } from '@/lib/supabase/server';
import { deliverOrderEmails } from '@/lib/order-email';

const admin = '/cuenta/administracion/';

function finish(section: string, status: string, product?: string): never {
  const params = new URLSearchParams({ estado: status });
  if (product) params.set('producto', product);
  redirect(admin + section + '?' + params);
}

function revalidateStore() {
  for (const path of ['/tienda', '/eventos', '/carrito', '/']) revalidatePath(path);
  revalidatePath('/tienda/[slug]', 'page');
  revalidatePath('/eventos/[slug]', 'page');
}

export async function saveContactRule(organization: string, form: FormData) {
  await requireDiveAdmin();
  const enabled = form.get('enabled') === 'on';
  const channels = [...new Set(form.getAll('channels').map(String))];
  const currency = field(form, 'currency');
  const rate = decimal(field(form, 'rate'), 4, 99999999.9999);
  const duplicate = integer(field(form, 'duplicate_minutes'), 1, 10080);
  if (!uuidPattern.test(organization) || !Object.hasOwn(currencies, currency) || rate === null || duplicate === null ||
    channels.some(channel => !Object.hasOwn(contactChannels, channel)) || (enabled && (!channels.length || rate === 0))) finish('contactos', 'datos');

  const database = await getSupabase();
  const { data } = await database.from('partner_revisions').select('id')
    .eq('organization_id', organization).eq('status', 'approved').limit(1);
  if (!data?.length) finish('contactos', 'error');
  const { error } = await database.from('contact_billing_rules').insert({
    organization_id: organization, enabled, channels, currency, rate, duplicate_minutes: duplicate,
  });
  finish('contactos', error ? 'error' : 'guardado');
}

export async function saveCampaign(id: string | null, form: FormData) {
  await requireDiveAdmin();
  const title = field(form, 'title');
  const description = field(form, 'description');
  const image = field(form, 'image_url');
  const target = httpsUrl(field(form, 'target_url'));
  const button = field(form, 'button_label');
  const placement = field(form, 'placement');
  const format = field(form, 'format');
  const start = requiredDate(field(form, 'starts_at'));
  const end = requiredDate(field(form, 'ends_at'));
  const priority = integer(field(form, 'priority'), 0, 1000);
  const delay = integer(field(form, 'popup_delay_seconds'), 0, 60);
  if ((id && !uuidPattern.test(id)) || title.length < 2 || title.length > 120 || description.length > 400 ||
    (image && !httpsUrl(image)) || !target || button.length < 2 || button.length > 40 ||
    !Object.hasOwn(placements, placement) || !Object.hasOwn(adFormats, format) || !start || !end || end <= start ||
    priority === null || delay === null) finish('publicidad', 'datos');

  const database = await getSupabase();
  const creative = {
    title, description, image_url: httpsUrl(image), target_url: target, button_label: button, placement, format,
    starts_at: start, ends_at: end, enabled: form.get('enabled') === 'on', priority, popup_delay_seconds: delay,
  };
  let terms = {};
  if (!id || form.has('model')) {
    const model = field(form, 'model');
    const currency = field(form, 'currency');
    const organization = field(form, 'organization_id');
    const rate = decimal(field(form, 'rate'), 4, 99999999.9999);
    if (!Object.hasOwn(adModels, model) || !Object.hasOwn(currencies, currency) ||
      rate === null || (organization && !uuidPattern.test(organization))) finish('publicidad', 'datos');
    if (organization) {
      const { data } = await database.from('partner_revisions').select('id')
        .eq('organization_id', organization).eq('status', 'approved').limit(1);
      if (!data?.length) finish('publicidad', 'datos');
    }
    terms = { model, currency, rate, organization_id: organization || null };
  }
  const write = database.from('ad_campaigns');
  const { error } = await (id ? write.update({ ...creative, ...terms }).eq('id', id).select('id').single()
    : write.insert({ ...creative, ...terms }));
  if (!error) for (const path of ['/', '/directorio', '/tienda', '/eventos']) revalidatePath(path);
  finish('publicidad', error?.code === '23514' ? 'contrato' : error ? 'error' : 'guardado');
}

export async function saveStoreItem(id: string | null, form: FormData) {
  await requireDiveAdmin();
  const kind = field(form, 'kind');
  const slug = field(form, 'slug');
  const name = field(form, 'name');
  const description = field(form, 'description');
  const image = field(form, 'image_url');
  const price = decimal(field(form, 'price'), 2, 1000000);
  const currency = field(form, 'currency');
  const available = field(form, 'stock');
  const stock = available ? integer(available, 0, 1000000) : null;
  const event = kind === 'ticket' ? requiredDate(field(form, 'event_at')) : null;
  const location = kind === 'ticket' ? field(form, 'location') : null;
  if ((id && !uuidPattern.test(id)) || !Object.hasOwn(storeKinds, kind) || slug.length > 120 || !slugPattern.test(slug) ||
    name.length < 2 || name.length > 120 || description.length > 3000 || (image && !httpsUrl(image)) ||
    price === null || !Object.hasOwn(currencies, currency) || (available && stock === null) ||
    (kind === 'ticket' && (!event || !location || location.length > 180 || stock === null))) finish('catalogo', 'datos');

  const database = await getSupabase();
  const entry = { slug, name, description, image_url: httpsUrl(image), price_minor: Math.round(price * 100),
    currency, stock, event_at: event, location, published: form.get('published') === 'on',
    ...(kind === 'product' && { uses_variants: form.get('uses_variants') === 'on' }) };
  const table = database.from('store_items');
  // When editing, protect stock if another order allocated units after the form was opened.
  const originalStock = field(form, 'original_stock');
  let update = id ? table.update(entry).eq('id', id).eq('kind', kind) : null;
  if (update) {
    update = update.is('parent_id', null);
    update = originalStock === '' ? update.is('stock', null) : update.eq('stock', originalStock);
  }
  const { error } = await (update ? update.select('id').single() : table.insert({ ...entry, kind }));
  if (!error) revalidateStore();
  const status = error?.code === '23505' ? 'slug' : error?.code === 'PGRST116' ? 'inventario' :
    error?.code === '23514' && kind === 'product' ? 'monedaVariante' : error ? 'error' : 'guardado';
  finish('catalogo', status, kind === 'product' ? slug : undefined);
}

export async function saveStoreVariant(parent: string, id: string | null, form: FormData) {
  await requireDiveAdmin();
  const color = field(form, 'color');
  const size = field(form, 'size');
  const hex = field(form, 'color_hex');
  const image = field(form, 'image_url');
  const price = decimal(field(form, 'price'), 2, 1000000);
  const available = field(form, 'stock');
  const stock = available ? integer(available, 0, 1000000) : null;
  if (!uuidPattern.test(parent) || (id && !uuidPattern.test(id)) || (!color && !size) || color.length > 60 ||
    size.length > 40 || (hex && (!color || !/^#[a-f0-9]{6}$/i.test(hex))) ||
    (image && !httpsUrl(image)) || price === null || (available && stock === null)) finish('catalogo', 'datosVariante');

  const database = await getSupabase();
  const { data: product, error: productError } = await database.from('store_items')
    .select('name,slug,currency,uses_variants').eq('id', parent).is('parent_id', null).eq('kind', 'product').maybeSingle();
  if (productError || !product?.uses_variants) finish('catalogo', 'datosVariante', product?.slug);
  const entry = {
    name: product.name, currency: product.currency, color: color || null, size: size || null, color_hex: hex || null,
    image_url: httpsUrl(image), price_minor: Math.round(price * 100), stock, published: form.get('published') === 'on',
  };
  const table = database.from('store_items');
  const original = field(form, 'original_stock');
  let update = id ? table.update(entry).eq('id', id).eq('parent_id', parent) : null;
  if (update) update = original === '' ? update.is('stock', null) : update.eq('stock', original);
  const { error } = await (update ? update.select('id').single() :
    table.insert({ ...entry, parent_id: parent, slug: 'sku-' + crypto.randomUUID(), kind: 'product' }));
  if (!error) revalidateStore();
  const status = error?.code === '23505' ? 'varianteDuplicada' : error?.code === 'PGRST116' ? 'inventario' :
    error?.message === 'Cannot change variant options after an order' ? 'varianteEnPedido' : error ? 'error' : 'guardado';
  finish('catalogo', status, product.slug);
}

export async function changeOrderStatus(id: string, form: FormData) {
  await requireDiveAdmin();
  const status = field(form, 'status');
  if (!uuidPattern.test(id) || !Object.hasOwn(orderStatuses, status)) finish('pedidos', 'datos');
  const database = await getSupabase();
  const { error } = await database.rpc('update_store_order', { target: id, next_status: status });
  if (!error) {
    revalidateStore();
    revalidatePath('/cuenta/pedidos');
  }
  finish('pedidos', error?.code === 'P0003' ? 'agotado' : error ? 'error' : 'guardado');
}

export async function retryOrderEmails(id: string) {
  await requireDiveAdmin();
  if (!uuidPattern.test(id)) finish('pedidos', 'datos');
  const database = await getSupabase();
  const { error } = await database.rpc('retry_store_emails', { target: id });
  if (error) finish('pedidos', 'error');
  const result = await deliverOrderEmails(id);
  finish('pedidos', result === 'unconfigured' ? 'correoConfig' : result === 'failed' ? 'correoError' : 'correo');
}
