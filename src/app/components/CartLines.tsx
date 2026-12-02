'use client';

import Link from 'next/link';
import { Minus, Plus, ShoppingBag } from 'lucide-react';
import { money, quantityLimit, type CartProduct } from '@/lib/business';
import { setCartQuantity, type Cart } from '@/lib/cart';

export function QuantityControl({ label, value, max, onChange, disabled = false }: {
  label: string; value: number; max: number; onChange: (next: number) => void; disabled?: boolean;
}) {
  const button = 'grid size-10 shrink-0 place-items-center text-slate-800 hover:bg-slate-100 disabled:text-slate-300';
  return <div role="group" aria-label={label} className="inline-flex w-fit shrink-0 items-center overflow-hidden rounded-lg border border-slate-300 bg-white">
    <button type="button" aria-label={`Reducir ${label.toLowerCase()}`} className={button} disabled={disabled || value <= 1} onClick={() => onChange(value - 1)}>
      <Minus size={16} aria-hidden />
    </button>
    <output aria-label={label} className="min-w-10 text-center font-semibold tabular-nums">{value}</output>
    <button type="button" aria-label={`Aumentar ${label.toLowerCase()}`} className={button} disabled={disabled || value >= max} onClick={() => onChange(value + 1)}>
      <Plus size={16} aria-hidden />
    </button>
  </div>;
}

export function cartSummary(cart: Cart, items: CartProduct[]) {
  const catalog = new Map(items.map(item => [item.id, item]));
  const lines = Object.entries(cart).map(([id, quantity]) => ({ id, quantity, item: catalog.get(id) }));
  const currency = lines.find(line => line.item)?.item?.currency;
  const mixed = lines.some(line => line.item && line.item.currency !== currency);
  const unavailable = lines.some(line => !line.item || line.quantity > quantityLimit(line.item.stock));
  const total = lines.reduce((sum, line) => sum + (line.item?.price_minor ?? 0) * line.quantity, 0);
  return { lines, currency, mixed, unavailable, total };
}

export function CartLines({ lines, disabled, onNavigate }: {
  lines: ReturnType<typeof cartSummary>['lines']; disabled?: boolean; onNavigate?: () => void;
}) {
  return <ul className="divide-y divide-slate-200">
    {lines.map(({ id, item, quantity }) => <li key={id} className="flex gap-3 py-4">
      <div className="grid size-16 shrink-0 place-items-center overflow-hidden rounded-lg border border-slate-200 bg-white">
        {item?.image ? <img src={item.image} alt="" className="size-full object-contain" /> :
          <ShoppingBag size={20} className="text-slate-500" aria-hidden />}
      </div>
      <div className="min-w-0 flex-1 space-y-2">
        {item ? <>
          <div className="flex flex-wrap items-baseline justify-between gap-x-2">
            <Link href={item.href} onClick={onNavigate} className="break-words font-semibold text-slate-900 hover:text-blue-700">{item.name}</Link>
            <p className="shrink-0 text-sm font-semibold text-slate-900">{money(item.price_minor * quantity / 100, item.currency)}</p>
          </div>
          {item.option && <p className="text-sm text-slate-600">{item.option}</p>}
          {quantity > 1 && <p className="text-xs text-slate-600">{money(item.price_minor / 100, item.currency)} por unidad</p>}
          {quantity > quantityLimit(item.stock) && <p className="text-sm text-red-800">{item.stock ? `Disponibles: ${item.stock}` : 'Agotado'}</p>}
        </> : <p className="text-sm text-slate-700">Este artículo ya no está disponible.</p>}
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          {item && <QuantityControl label={`Cantidad de ${item.name}${item.option ? ' ' + item.option : ''}`}
            value={quantity} max={quantityLimit(item.stock)} onChange={next => setCartQuantity(id, next)} disabled={disabled} />}
          <button type="button" disabled={disabled} onClick={() => setCartQuantity(id, 0)}
            className="min-h-10 text-sm font-medium text-blue-800 underline-offset-2 hover:underline">Quitar</button>
        </div>
      </div>
    </li>)}
  </ul>;
}
