'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ShoppingBag } from 'lucide-react';
import { cartOpenEvent, useCart } from '@/lib/cart';
import { money, type CartProduct } from '@/lib/business';
import { primary, secondary } from './BusinessWorkspace';
import { CartLines, cartSummary } from './CartLines';
import { Sheet, SheetContent, SheetDescription, SheetTitle } from './ui/sheet';

export function CartDrawer() {
  const cart = useCart();
  const opener = useRef<HTMLElement | null>(null);
  const [open, setOpen] = useState(false);
  const [request, setRequest] = useState(0);
  const [result, setResult] = useState<{ key: string; items: CartProduct[]; error?: boolean }>();
  const ids = Object.keys(cart).sort().join(',');
  const key = ids + ':' + request;
  const fresh = result?.key === key ? result : undefined;
  const summary = cartSummary(cart, fresh?.items ?? []);
  const count = Object.values(cart).reduce((total, quantity) => total + quantity, 0);

  useEffect(() => {
    const show = () => {
      opener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      setRequest(value => value + 1);
      setOpen(true);
    };
    window.addEventListener(cartOpenEvent, show);
    return () => window.removeEventListener(cartOpenEvent, show);
  }, []);

  useEffect(() => {
    if (!open || !ids) return;
    const controller = new AbortController();
    fetch('/api/carrito?' + new URLSearchParams({ ids }), { signal: controller.signal, cache: 'no-store' })
      .then(async response => {
        if (!response.ok) throw new Error('Cart unavailable');
        const { items } = await response.json() as { items: CartProduct[] };
        setResult({ key, items });
      })
      .catch(() => { if (!controller.signal.aborted) setResult({ key, items: [], error: true }); });
    return () => controller.abort();
  }, [open, ids, key]);

  return <Sheet open={open} onOpenChange={setOpen}>
    <SheetContent className="z-[60] h-dvh w-full gap-0 bg-white sm:max-w-md" onCloseAutoFocus={event => {
      event.preventDefault();
      if (opener.current?.isConnected) opener.current.focus();
    }}>
      <div className="border-b border-slate-200 p-5 pr-12">
        <SheetTitle className="text-2xl font-bold">Tu carrito</SheetTitle>
        <SheetDescription className="mt-1">{count === 1 ? '1 artículo' : `${count} artículos`}</SheetDescription>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5">
        {!ids ? <div className="grid h-full min-h-48 place-content-center justify-items-center gap-3 text-center">
          <ShoppingBag size={34} className="text-blue-700" aria-hidden />
          <p className="font-semibold">Tu carrito está vacío</p>
          <Link href="/tienda" className={primary} onClick={() => setOpen(false)}>Ver productos</Link>
        </div> : !fresh ? <p className="py-5 text-slate-700" role="status">Cargando tu carrito…</p> :
          fresh.error ? <div className="space-y-3 py-5">
            <p role="alert">No pudimos actualizar tu carrito.</p>
            <button className={secondary} onClick={() => setRequest(value => value + 1)}>Reintentar</button>
          </div> : <CartLines lines={summary.lines} onNavigate={() => setOpen(false)} />}
      </div>
      {!!ids && <div className="space-y-3 border-t border-slate-200 p-5">
        {fresh && !fresh.error && (summary.mixed ?
          <p role="alert" className="text-sm text-red-800">Cada solicitud debe usar una misma moneda.</p> :
          summary.currency && <p className="flex items-center justify-between gap-2 text-lg font-bold"><span>Subtotal</span>
            <span>{money(summary.total / 100, summary.currency)}</span></p>)}
        <Link href="/carrito" className={`${primary} w-full`} onClick={() => setOpen(false)}>
          {summary.unavailable || summary.mixed ? 'Revisar carrito' : 'Continuar con la compra'}
        </Link>
        <button type="button" className="min-h-10 w-full text-sm font-semibold text-blue-800 hover:underline" onClick={() => setOpen(false)}>
          Seguir explorando
        </button>
      </div>}
    </SheetContent>
  </Sheet>;
}
