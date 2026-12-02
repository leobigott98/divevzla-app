'use client';

import { useActionState, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { browserId } from '@/lib/browser-activity';
import { money, type CartLine, type CartProduct } from '@/lib/business';
import { clearPurchased, useCart } from '@/lib/cart';
import { CartLines, cartSummary } from '../components/CartLines';
import { Field, input, panel, primary, secondary } from '../components/BusinessWorkspace';
import { submitCheckout, type CheckoutResult } from './actions';

const orderSession = 'divevzla-checkout';

export function Checkout({ items, email, name }: { items: CartProduct[]; email: string; name: string }) {
  const cart = useCart();
  const [state, action, pending] = useActionState(submitCheckout, {} as CheckoutResult);
  const [session, setSession] = useState<{ signature: string; order: string; visitor: string }>();
  const [contact, setContact] = useState({ name, email, phone: '', notes: '' });
  const submitted = useRef(cart);
  const cleared = useRef(false);
  const { lines, currency, mixed, unavailable, total } = cartSummary(cart, items);
  const payload: CartLine[] = lines.flatMap(({ item, quantity }) => item ? [{
    id: item.id, quantity, quoted_price: item.price_minor, quoted_currency: item.currency,
  }] : []).sort((a, b) => a.id.localeCompare(b.id));
  const signature = JSON.stringify(payload);

  useEffect(() => {
    if (signature === '[]' || !window.crypto?.randomUUID) return;
    let order = '';
    try {
      const previous = JSON.parse(window.sessionStorage.getItem(orderSession) ?? 'null');
      if (previous?.signature === signature) order = previous.order;
      order ||= crypto.randomUUID();
      window.sessionStorage.setItem(orderSession, JSON.stringify({ signature, order }));
    } catch {
      order ||= crypto.randomUUID();
    }
    setSession({ signature, order, visitor: browserId() });
  }, [signature]);

  useEffect(() => {
    if (!state.order || cleared.current) return;
    cleared.current = true;
    try { window.sessionStorage.removeItem(orderSession); } catch {}
    clearPurchased(submitted.current);
  }, [state.order]);

  if (state.order) return <section className={panel}>
    <h2 className="text-2xl font-bold">Solicitud recibida</h2>
    <p>El equipo de Dive Vzla se pondrá en contacto para confirmar la disponibilidad y coordinar el pago y la entrega o el acceso al evento.</p>
    <p className="break-all text-sm text-slate-700"><strong>Referencia</strong> {state.order}</p>
    <div className="flex flex-wrap gap-2">
      <Link href="/tienda" className={secondary}>Volver a la tienda</Link>
      {email && <Link href="/cuenta/pedidos" className={secondary}>Ver mis solicitudes</Link>}
    </div>
  </section>;

  if (!lines.length) return <section className={panel}>
    <p>Tu carrito está vacío.</p>
    <Link href="/tienda" className={primary}>Ver productos</Link>
  </section>;

  return <div className="grid items-start gap-5 lg:grid-cols-[1fr_23rem]">
    <section className={panel}>
      <h2 className="text-xl font-bold">Tu selección</h2>
      <CartLines lines={lines} disabled={pending} />
      {mixed ? <p role="alert" className="text-red-800">Cada solicitud debe tener artículos de una misma moneda.</p> :
        currency && <p className="border-t pt-3 font-bold">Total solicitado {money(total / 100, currency)}</p>}
    </section>
    <section className={panel}>
      <h2 className="text-xl font-bold">Solicitar compra</h2>
      <p className="text-sm text-slate-700">Dive Vzla coordinará el pago y la entrega después de confirmar tu solicitud.</p>
      <form action={action} onSubmit={() => { submitted.current = cart; }} className="space-y-3">
        <input type="hidden" name="cart" value={signature} />
        <input type="hidden" name="order_key" value={session?.order ?? ''} />
        <input type="hidden" name="visitor" value={session?.visitor ?? ''} />
        <div hidden aria-hidden="true"><input name="fax" tabIndex={-1} autoComplete="off" /></div>
        <Field label="Nombre"><input name="name" className={input} autoComplete="name" value={contact.name} minLength={2} maxLength={120}
          onChange={event => setContact({ ...contact, name: event.target.value })} required /></Field>
        <Field label="Correo"><input name="email" type="email" className={input} autoComplete="email" value={contact.email} maxLength={254}
          onChange={event => setContact({ ...contact, email: event.target.value })} required /></Field>
        <Field label="Teléfono"><input name="phone" type="tel" className={input} autoComplete="tel" value={contact.phone} minLength={7} maxLength={40}
          onChange={event => setContact({ ...contact, phone: event.target.value })} required /></Field>
        <Field label="Notas de entrega o acceso (opcional)"><textarea name="notes" className={input} rows={2} maxLength={700} value={contact.notes}
          onChange={event => setContact({ ...contact, notes: event.target.value })} /></Field>
        {state.error && <p role="alert" className="text-sm text-red-800">{state.error}</p>}
        <button className={primary} disabled={pending || session?.signature !== signature || !payload.length || unavailable || mixed}>
          {pending ? 'Guardando solicitud…' : 'Enviar solicitud'}
        </button>
      </form>
    </section>
  </div>;
}
