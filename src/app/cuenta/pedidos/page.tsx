import { getAccount } from '@/lib/account';
import { caracasDate, money, orderStatuses, type Currency } from '@/lib/business';
import { getSupabase } from '@/lib/supabase/server';
import { DataUnavailable, panel, Workspace } from '../../components/BusinessWorkspace';

export default async function MyOrders() {
  const { user } = await getAccount();
  const database = await getSupabase();
  const { data, error } = await database.from('store_orders')
    .select('id,status,created_at,currency,total_minor,store_order_items(item_id,name,quantity)')
    .eq('buyer_id', user.id).order('created_at', { ascending: false });

  return <Workspace title="Mis solicitudes" back={{ label: 'Mi cuenta', href: '/cuenta' }}>
    {error ? <DataUnavailable /> : !data.length ? <p className={panel}>Todavía no hay solicitudes vinculadas a tu cuenta.</p> :
      data.map(order => <article className={panel} key={order.id}>
        <h2 className="text-xl font-bold">{orderStatuses[order.status as keyof typeof orderStatuses]} · {money(Number(order.total_minor) / 100, order.currency as Currency)}</h2>
        <p className="break-all text-sm text-slate-600">{caracasDate(order.created_at)} · {order.id}</p>
        <ul className="space-y-1">{order.store_order_items.map(line => <li key={line.item_id}>{line.quantity} × {line.name}</li>)}</ul>
      </article>)}
  </Workspace>;
}
