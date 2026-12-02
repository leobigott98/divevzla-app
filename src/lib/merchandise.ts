import { httpsUrl, type CartProduct, type StoreItem } from './business';

export type Product = {
  slug: string;
  name: string;
  description: string;
  category?: string;
  images: { src: string; alt: string }[];
  item?: StoreItem;
  variants: StoreItem[];
};

const merchandise = [
  { slug: 'franela-v1', name: 'Franela V1', category: 'Ropa', description: 'Franela gráfica de la colección Dive Vzla, con diseño al frente y en la espalda.', views: { frente: 'Vista frontal', espalda: 'Vista posterior' } },
  { slug: 'franela-v2', name: 'Franela V2', category: 'Ropa', description: 'Franela gráfica de la colección Dive Vzla en blanco, azul y amarillo neón.', views: { 'diseno-1': 'Blanca', 'diseno-2': 'Azul', 'diseno-3': 'Amarillo neón' } },
  { slug: 'jersey-sencilla', name: 'Jersey sencilla', category: 'Ropa', description: 'Jersey de la colección Dive Vzla, con vistas del frente y de la espalda.', views: { frente: 'Vista frontal', espalda: 'Vista posterior' } },
  { slug: 'jersey-con-capucha', name: 'Jersey con capucha', category: 'Ropa', description: 'Jersey con capucha de la colección Dive Vzla.', views: { frente: 'Vista frontal', espalda: 'Vista posterior' } },
  { slug: 'gorra', name: 'Gorra Dive Vzla', category: 'Accesorios', description: 'Gorra con el logo de Dive Vzla en dos combinaciones de color.', views: { principal: 'Amarillo neón y azul', alternativa: 'Azul' } },
  { slug: 'sombrero', name: 'Sombrero Dive Vzla', category: 'Accesorios', description: 'Sombrero con el logo de Dive Vzla.', views: { principal: 'Vista del sombrero' } },
  { slug: 'cooler-v1', name: 'Cooler V1', category: 'Termos y tazas', description: 'Termo de la colección Dive Vzla con correa y tres colores en la galería.', views: { 'diseno-1': 'Azul', 'diseno-2': 'Plateado', 'diseno-3': 'Amarillo neón' } },
  { slug: 'cooler-v2', name: 'Cooler V2', category: 'Termos y tazas', description: 'Termo con tapa de boquilla y tres colores en la galería.', views: { 'diseno-1': 'Azul', 'diseno-2': 'Plateado', 'diseno-3': 'Amarillo neón' } },
  { slug: 'taza', name: 'Taza Dive Vzla', category: 'Termos y tazas', description: 'Taza azul con el logo de Dive Vzla.', views: { principal: 'Vista de la taza' } },
  { slug: 'llavero', name: 'Llavero Dive Vzla', category: 'Accesorios', description: 'Llavero con el logo de Dive Vzla.', views: { principal: 'Vista del llavero' } },
];

function publishedImage(item?: StoreItem) {
  const src = httpsUrl(item?.image_url);
  return src && item ? [{ src, alt: item.name }] : [];
}

export function getProducts(items: StoreItem[]): Product[] {
  const published = new Map(items.filter(item => item.kind === 'product' && !item.parent_id).map(item => [item.slug, item]));
  const variants = new Map<string, StoreItem[]>();
  for (const item of items) {
    if (!item.parent_id) continue;
    if (!variants.has(item.parent_id)) variants.set(item.parent_id, []);
    variants.get(item.parent_id)!.push(item);
  }
  const products = merchandise.map(({ slug, name, category, description, views }) => {
    const item = published.get(slug);
    published.delete(slug);
    return {
      slug, name: item?.name ?? name, description: item?.description || description, category, item,
      variants: item?.uses_variants ? variants.get(item.id) ?? [] : [],
      images: [...publishedImage(item), ...Object.entries(views).map(([view, alt]) => ({
        src: `/images/productos/${slug}/${view}.webp`, alt: `${name} · ${alt}`,
      }))],
    };
  });
  return [...products, ...[...published.values()].map(item => ({
    slug: item.slug, name: item.name, description: item.description, item, images: publishedImage(item),
    variants: item.uses_variants ? variants.get(item.id) ?? [] : [],
  }))];
}

export function productOptions(product: Product) {
  return product.item?.uses_variants ? product.variants : product.item ? [product.item] : [];
}

const normalize = (value: string) => value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

export function productImage(product: Product, option?: StoreItem) {
  const variantImage = option?.parent_id && httpsUrl(option.image_url);
  if (variantImage) return variantImage;
  const color = option?.color && normalize(option.color);
  const matching = color ? product.images.find(image => normalize(image.alt.split(' · ').at(-1) ?? '') === color) : undefined;
  return matching?.src ?? product.images[0]?.src;
}

export function getCartProducts(items: StoreItem[]): CartProduct[] {
  const productLines = getProducts(items).flatMap(product => productOptions(product).map(item => ({
    id: item.id, name: product.name, price_minor: item.price_minor, currency: item.currency, stock: item.stock,
    href: `/tienda/${product.slug}`, image: productImage(product, item),
    option: [item.color, item.size].filter(Boolean).join(' / ') || undefined,
  })));
  const tickets = items.filter(item => item.kind === 'ticket').map(item => ({
    id: item.id, name: item.name, price_minor: item.price_minor, currency: item.currency, stock: item.stock,
    href: `/eventos/${item.slug}`, image: httpsUrl(item.image_url) ?? undefined,
  }));
  return [...productLines, ...tickets];
}
