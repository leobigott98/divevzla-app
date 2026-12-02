export const currencies = { USD: 'USD', VES: 'VES' } as const;
export type Currency = keyof typeof currencies;
export const contactChannels = {
  instagram: 'Instagram', phone: 'Teléfono', whatsapp: 'WhatsApp', email: 'Correo', website: 'Sitio web',
} as const;
export type ContactChannel = keyof typeof contactChannels;
export const placements = { home: 'Portada', directory: 'Directorio', shop: 'Tienda', events: 'Eventos' } as const;
export type Placement = keyof typeof placements;
export const adFormats = { banner: 'Banner', popup: 'Pop-up' } as const;
export const adModels = { cpc: 'Costo por clic', cpm: 'Costo por mil impresiones', fixed: 'Tarifa fija' } as const;
export const organizationKinds = { dive_center: 'Centro de buceo', shop: 'Tienda' } as const;
export const revisionStatuses = { pending: 'En revisión', approved: 'Aprobada', rejected: 'Devuelta' } as const;
export const orderStatuses = {
  requested: 'Solicitada', confirmed: 'Confirmada', completed: 'Completada', cancelled: 'Cancelada',
} as const;
export const storeKinds = { product: 'Producto', ticket: 'Entrada' } as const;
export const CARACAS = 'America/Caracas';
export const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function money(amount: number, currency: Currency, decimals = 2) {
  return new Intl.NumberFormat('es-VE', {
    style: 'currency', currency, currencyDisplay: 'code',
    minimumFractionDigits: 2, maximumFractionDigits: decimals,
  }).format(amount);
}

export function caracasDate(value: string) {
  return new Intl.DateTimeFormat('es-VE', {
    timeZone: CARACAS, dateStyle: 'medium', timeStyle: 'short',
  }).format(new Date(value));
}

export function httpsUrl(value?: string | null) {
  if (!value) return null;
  try {
    const url = new URL(value);
    if (url.protocol === 'https:' && !url.username && !url.password) return url.href;
  } catch {
    return null;
  }
  return null;
}

export type StoreItem = {
  id: string; slug: string; kind: keyof typeof storeKinds; name: string; description: string;
  image_url: string | null; price_minor: number; currency: Currency; stock: number | null;
  event_at: string | null; location: string | null; published: boolean;
  parent_id?: string | null; uses_variants?: boolean;
  color?: string | null; size?: string | null; color_hex?: string | null;
};

export type CartProduct = Pick<StoreItem, 'id' | 'name' | 'price_minor' | 'currency' | 'stock'> & {
  option?: string; image?: string; href: string;
};

export const maxCartUnits = 20;
export const quantityLimit = (stock: number | null) => Math.min(stock ?? maxCartUnits, maxCartUnits);

export type CartLine = { id: string; quantity: number; quoted_price: number; quoted_currency: Currency };
export type Ad = {
  id: string; title: string; description: string; image_url: string | null; target_url: string;
  button_label: string; format: keyof typeof adFormats; popup_delay_seconds: number;
};
