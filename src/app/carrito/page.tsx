import Link from 'next/link';
import { getStoreCatalog } from '@/lib/business-server';
import { getCartProducts } from '@/lib/merchandise';
import { getSupabase } from '@/lib/supabase/server';
import { DataUnavailable, secondary, Workspace } from '../components/BusinessWorkspace';
import { Checkout } from './Checkout';

export const metadata = { title: 'Carrito | Dive Vzla' };

export default async function CartPage() {
  const database = await getSupabase();
  const [{ items, unavailable }, { data: { user } }] = await Promise.all([getStoreCatalog(), database.auth.getUser()]);
  return <Workspace title="Carrito" back={{ label: 'Tienda', href: '/tienda' }}>
    <Link href="/eventos" className={secondary}>Ver eventos</Link>
    {unavailable ? <DataUnavailable /> : <Checkout items={getCartProducts(items)} email={user?.email ?? ''} name={user?.user_metadata.display_name ?? ''} />}
  </Workspace>;
}
