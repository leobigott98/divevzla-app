import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowRight, ShoppingBag } from 'lucide-react';
import { money } from '@/lib/business';
import { getAds, getStoreCatalog } from '@/lib/business-server';
import { getProducts, productOptions, type Product } from '@/lib/merchandise';
import { CampaignPlacement } from './CampaignPlacement';
import { AddToCart, CartLink } from './StoreButtons';
import { secondary, Workspace } from './BusinessWorkspace';
import { ProductPurchase } from './ProductPurchase';

export function ProductCard({ product, showCart = false }: { product: Product; showCart?: boolean }) {
  const image = product.images[0];
  const options = productOptions(product);
  const available = options.filter(item => item.stock !== 0);
  const prices = available.length ? available : options;
  const minimum = prices.reduce((lowest, item) => Math.min(lowest, item.price_minor), Infinity);
  const varied = prices.some(item => item.price_minor !== minimum);
  return <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:border-blue-200 hover:shadow-md">
    <Link href={`/tienda/${product.slug}`} aria-label={`Ver producto ${product.name}`} className="flex flex-1 flex-col focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-blue-700">
      <div className="relative grid aspect-[4/3] place-items-center overflow-hidden border-b border-slate-100 bg-white">
        {image ? <img src={image.src} alt="" loading="lazy" width={480} height={360}
          className="absolute inset-0 size-full object-contain transition-transform motion-safe:group-hover:scale-[1.03]" /> :
          <ShoppingBag size={40} className="text-blue-700" aria-hidden />}
      </div>
      <div className="flex flex-1 flex-col items-start gap-2 p-5">
        {product.category && <p className="text-sm text-slate-600">{product.category}</p>}
        <h3 className="text-xl font-bold group-hover:text-blue-800">{product.name}</h3>
        <div className="mt-auto flex w-full flex-wrap items-center justify-between gap-x-3 gap-y-1 pt-2 text-sm">
          {prices[0] && <p className="font-semibold text-blue-900">{varied && 'Desde '}{money(minimum / 100, prices[0].currency)}</p>}
          <span className="inline-flex items-center gap-1 font-semibold text-blue-700">{product.item?.uses_variants ? 'Ver opciones' : 'Ver producto'} <ArrowRight size={16} aria-hidden /></span>
        </div>
      </div>
    </Link>
    {showCart && product.item && !product.item.uses_variants && <div className="px-5 pb-5"><AddToCart item={product.item} /></div>}
  </article>;
}

export async function MerchandiseCatalog() {
  const [{ items }, ads] = await Promise.all([getStoreCatalog(), getAds('shop')]);
  const products = getProducts(items);
  return <Workspace title="Tienda Dive Vzla" back={{ label: 'Portada', href: '/' }}>
    <nav aria-label="Tienda" className="flex flex-wrap items-center gap-2">
      <Link href="/cursos" className={secondary}>Ver cursos</Link>
      <Link href="/eventos" className={secondary}>Ver eventos</Link>
      <CartLink />
    </nav>
    <CampaignPlacement ads={ads} placement="shop" />
    <section aria-labelledby="store-products">
      <h2 id="store-products" className="mb-4 text-2xl font-bold">Productos</h2>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {products.map(product => <ProductCard product={product} key={product.slug} showCart />)}
      </div>
    </section>
  </Workspace>;
}

export async function MerchandiseDetail({ slug }: { slug: string }) {
  const { items } = await getStoreCatalog();
  const product = getProducts(items).find(value => value.slug === slug);
  if (!product) notFound();

  return <Workspace title={product.name} back={{ label: 'Tienda', href: '/tienda' }}>
    <nav aria-label="Tienda" className="flex justify-end"><CartLink /></nav>
    <ProductPurchase product={product} />
  </Workspace>;
}
