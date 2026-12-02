import { uuidPattern } from '@/lib/business';
import { getStoreCatalog } from '@/lib/business-server';
import { getCartProducts } from '@/lib/merchandise';

export async function GET(request: Request) {
  const ids = new Set((new URL(request.url).searchParams.get('ids') ?? '').split(',').filter(id => uuidPattern.test(id)));
  if (ids.size > 20) return Response.json({ items: [] }, { status: 400 });
  if (!ids.size) return Response.json({ items: [] });
  const { items, unavailable } = await getStoreCatalog();
  if (unavailable) return Response.json({ items: [] }, { status: 503 });
  return Response.json({ items: getCartProducts(items).filter(item => ids.has(item.id)) }, {
    headers: { 'Cache-Control': 'no-store' },
  });
}
