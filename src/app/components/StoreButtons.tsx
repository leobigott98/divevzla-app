'use client';

import { useState } from 'react';
import { ShoppingCart } from 'lucide-react';
import { quantityLimit, type StoreItem } from '@/lib/business';
import { addCartUnits, openCart, useCart } from '@/lib/cart';
import { primary, secondary } from './BusinessWorkspace';
import { QuantityControl } from './CartLines';

export function CartLink({ compact = false }: { compact?: boolean }) {
  const cart = useCart();
  const count = Object.values(cart).reduce((sum, quantity) => sum + quantity, 0);
  return <button type="button" aria-label={count ? `Abrir carrito, ${count} artículos` : 'Abrir carrito'}
    aria-haspopup="dialog" onClick={openCart}
    className={compact ? 'relative grid size-10 place-items-center rounded-lg text-blue-900 hover:bg-blue-50' : `${secondary} gap-2`}>
    <ShoppingCart size={20} aria-hidden />
    {!compact && 'Carrito'}
    {count > 0 && <span aria-hidden className={compact ? 'absolute right-0 top-0 grid min-h-5 min-w-5 place-items-center rounded-full bg-blue-700 px-1 text-xs font-bold text-white' : ''}>{count}</span>}
  </button>;
}

export function AddToCart({ item, chooseQuantity = false }: { item: StoreItem; chooseQuantity?: boolean }) {
  const cart = useCart();
  const [message, setMessage] = useState('');
  const [quantity, setQuantity] = useState(1);
  const count = cart[item.id] ?? 0;
  const max = quantityLimit(item.stock);
  const remaining = Math.max(0, max - count);
  const requested = Math.min(quantity, remaining || 1);
  return <div className="space-y-2">
    <div className="flex flex-wrap items-end gap-3">
      {chooseQuantity && <div className="space-y-1">
        <p className="text-sm font-medium text-slate-700">Cantidad</p>
        <QuantityControl label="Cantidad del producto" value={requested} max={remaining} onChange={setQuantity} disabled={!remaining} />
      </div>}
      <button type="button" className={`${primary} min-h-10 gap-2`} disabled={!remaining} onClick={() => {
        if (!addCartUnits(item.id, requested, max)) {
          setMessage('Revisa la cantidad o quita un artículo del carrito antes de añadir otro.');
          return;
        }
        setMessage('');
        setQuantity(1);
        openCart();
      }}>
        <ShoppingCart size={18} aria-hidden />
        {max === 0 ? 'Agotado' : !remaining ? 'Máximo en carrito' : 'Añadir al carrito'}
      </button>
    </div>
    {message && <p role="status" className="text-sm text-slate-700">{message}</p>}
  </div>;
}
