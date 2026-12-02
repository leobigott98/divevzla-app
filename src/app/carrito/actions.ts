'use server';

import { after } from 'next/server';
import { headers } from 'next/headers';
import { currencies, uuidPattern, type CartLine } from '@/lib/business';
import { field } from '@/lib/business-server';
import { activityKey } from '@/lib/activity-server';
import { deliverOrderEmails } from '@/lib/order-email';
import { getBusinessService } from '@/lib/supabase/business';
import { getSupabase } from '@/lib/supabase/server';

export type CheckoutResult = { error?: string; order?: string };

function isCartLine(line: unknown): line is CartLine {
  if (!line || typeof line !== 'object') return false;
  const value = line as CartLine;
  return typeof value.id === 'string' && uuidPattern.test(value.id) &&
    Number.isInteger(value.quantity) && value.quantity >= 1 && value.quantity <= 20 &&
    Number.isInteger(value.quoted_price) && value.quoted_price >= 0 && value.quoted_price <= 100000000 &&
    typeof value.quoted_currency === 'string' && Object.hasOwn(currencies, value.quoted_currency);
}

export async function submitCheckout(_: CheckoutResult, form: FormData): Promise<CheckoutResult> {
  const orderKey = field(form, 'order_key');
  const email = field(form, 'email').toLowerCase();
  const name = field(form, 'name');
  const phone = field(form, 'phone');
  const notes = field(form, 'notes');
  if (!uuidPattern.test(orderKey) || name.length < 2 || name.length > 120 || /[\u0000-\u001f\u007f]/.test(name) ||
    !/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(email) || email.length > 254 || !/^[+0-9 ().-]{7,40}$/.test(phone) ||
    phone.replace(/\D/g, '').length < 7 ||
    notes.length > 700 || field(form, 'fax')) return { error: 'Revisa los datos de contacto de tu solicitud.' };

  const raw = field(form, 'cart');
  let cart: unknown;
  try { if (raw.length <= 5000) cart = JSON.parse(raw); } catch {}
  if (!Array.isArray(cart) || cart.length < 1 || cart.length > 20 || !cart.every(isCartLine) ||
    new Set(cart.map(line => line.id.toLowerCase())).size !== cart.length) return { error: 'Revisa los productos y entradas de tu carrito.' };

  const service = getBusinessService();
  if (!service) return { error: 'Por el momento no podemos recibir solicitudes. Intenta más tarde.' };
  const source = activityKey(await headers(), field(form, 'visitor'));
  if (!source) return { error: 'No pudimos validar la sesión del carrito. Recarga la página e intenta de nuevo.' };
  const auth = await getSupabase();
  const { data: { user } } = await auth.auth.getUser();
  const { data, error } = await service.rpc('submit_store_order', {
    order_key: orderKey, account_id: user?.id ?? null, customer_name: name, customer_email: email,
    customer_phone: phone, customer_notes: notes, cart, source_key: source,
  });
  if (error || typeof data !== 'string') {
    return { error: error?.code === 'P4290' ? 'Has enviado varias solicitudes. Intenta más tarde.' :
      error?.code === 'P0002' ? 'Cambió el precio o la disponibilidad de un artículo. Recarga el carrito y revísalo.' :
      'No pudimos guardar la solicitud. Intenta de nuevo.' };
  }
  after(async () => { await deliverOrderEmails(data); });
  return { order: data };
}
