'use client';

import { useState } from 'react';
import { money, type StoreItem } from '@/lib/business';
import { productImage, type Product } from '@/lib/merchandise';
import { panel } from './BusinessWorkspace';
import { CatalogCarousel } from './CatalogCarousel';
import { AddToCart } from './StoreButtons';

const optionKey = (value?: string | null) => (value ?? '').trim().toLocaleLowerCase('es');

export function ProductPurchase({ product }: { product: Product }) {
  const [selectedId, setSelectedId] = useState('');
  const variants = product.variants;
  const selected = variants.find(item => item.id === selectedId) ?? variants.find(item => item.stock !== 0) ?? variants[0];
  const selectedColor = optionKey(selected?.color);
  const colors = [...new Map(variants.map(item => [optionKey(item.color), item])).values()];
  const sizes = variants.filter(item => optionKey(item.color) === selectedColor);
  const purchasable = product.item?.uses_variants ? selected : product.item;
  const cover = productImage(product, selected);
  const photos = cover ? [
    product.images.find(photo => photo.src === cover) ?? { src: cover, alt: `${product.name} · ${selected?.color ?? selected?.size ?? 'Variante'}` },
    ...product.images.filter(photo => photo.src !== cover),
  ] : [];
  const figures = photos.map(photo => <figure key={photo.src}>
    <img src={photo.src} alt={photo.alt} className="aspect-[4/3] max-h-[540px] w-full object-contain" />
    <figcaption className="border-t border-slate-100 px-4 py-2 text-center text-sm text-slate-600">{photo.alt}</figcaption>
  </figure>);

  function chooseColor(option: StoreItem) {
    const matching = variants.filter(item => optionKey(item.color) === optionKey(option.color));
    const next = matching.find(item => optionKey(item.size) === optionKey(selected?.size) && item.stock !== 0) ??
      matching.find(item => item.stock !== 0) ?? matching[0];
    setSelectedId(next.id);
  }

  const optionClass = (active: boolean) => `inline-flex min-h-10 items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium ${
    active ? 'border-blue-700 bg-blue-50 text-blue-950 ring-1 ring-blue-700' : 'border-slate-300 bg-white text-slate-800 hover:border-blue-600'}`;

  return <div className={`grid items-start gap-5 ${figures.length ? 'md:grid-cols-[1.35fr_1fr]' : ''}`}>
    {!!figures.length && <div className="min-w-0 rounded-2xl border border-slate-200 bg-white shadow-sm">
      {figures.length > 1 ? <CatalogCarousel key={cover} label={`Galería de ${product.name}`}>{figures}</CatalogCarousel> : figures[0]}
    </div>}
    <section className={panel} aria-label="Información del producto">
      {product.category && <p className="font-semibold text-blue-800">{product.category}</p>}
      {product.description && <p className="whitespace-pre-wrap text-slate-700">{product.description}</p>}
      {colors.some(item => item.color) && <fieldset className="space-y-2">
        <legend className="text-sm font-semibold text-slate-900">Color</legend>
        <div className="flex flex-wrap gap-2">{colors.map(item => <button key={optionKey(item.color)} type="button"
          aria-pressed={optionKey(item.color) === selectedColor} className={optionClass(optionKey(item.color) === selectedColor)}
          onClick={() => chooseColor(item)}>
          {item.color_hex && /^#[a-f0-9]{6}$/i.test(item.color_hex) &&
            <span aria-hidden className="size-4 rounded-full border border-slate-400" style={{ backgroundColor: item.color_hex }} />}
          {item.color || 'Sin color'}
        </button>)}</div>
      </fieldset>}
      {sizes.some(item => item.size) && <fieldset className="space-y-2">
        <legend className="text-sm font-semibold text-slate-900">Talla</legend>
        <div className="flex flex-wrap gap-2">{sizes.map(item => <button key={item.id} type="button"
          aria-pressed={item.id === selected?.id} className={optionClass(item.id === selected?.id)} onClick={() => setSelectedId(item.id)}>
          {item.size || 'Única'}{item.stock === 0 && ' · Agotada'}
        </button>)}</div>
      </fieldset>}
      {purchasable ? <>
        <p className="text-2xl font-bold text-blue-800" aria-live="polite">{money(purchasable.price_minor / 100, purchasable.currency)}</p>
        {purchasable.stock !== null && <p className="text-sm text-slate-700">{purchasable.stock ? `${purchasable.stock} disponibles` : 'Agotado'}</p>}
        <AddToCart key={purchasable.id} item={purchasable} chooseQuantity />
      </> : <p className="text-sm text-slate-600">Precio y disponibilidad por confirmar.</p>}
    </section>
  </div>;
}
