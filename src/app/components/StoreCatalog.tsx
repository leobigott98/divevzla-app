import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CalendarDays, MapPin, Ticket } from 'lucide-react';
import { caracasDate, httpsUrl, money, type StoreItem } from '@/lib/business';
import { getAds, getStoreCatalog } from '@/lib/business-server';
import { AddToCart, CartLink } from './StoreButtons';
import { DataUnavailable, panel, secondary, Workspace } from './BusinessWorkspace';
import { CampaignPlacement } from './CampaignPlacement';
import { ExpoFeature } from './ExpoDiveSection';

function TicketCards({ items }: { items: StoreItem[] }) {
  return <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
    {items.map(item => {
      const image = httpsUrl(item.image_url);
      const path = '/eventos/' + item.slug;
      return <article key={item.id} className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        {image ? <img src={image} alt="" loading="lazy" className="h-52 w-full object-cover" /> :
          <div className="flex h-36 items-center justify-center bg-blue-50 text-blue-700"><Ticket size={42} aria-hidden /></div>}
        <div className="flex flex-1 flex-col items-start gap-3 p-5">
          <h3 className="text-xl font-bold"><Link href={path} className="hover:text-blue-700 hover:underline">{item.name}</Link></h3>
          {item.event_at && <p className="flex gap-2 text-sm"><CalendarDays size={16} /> {caracasDate(item.event_at)}</p>}
          {item.location && <p className="flex gap-2 text-sm"><MapPin size={16} /> {item.location}</p>}
          {item.description && <p className="line-clamp-3 whitespace-pre-wrap text-sm text-slate-700">{item.description}</p>}
          <p className="mt-auto text-lg font-bold text-blue-800">{money(item.price_minor / 100, item.currency)}</p>
          <AddToCart item={item} />
        </div>
      </article>;
    })}
  </div>;
}

export async function EventsCatalog() {
  const [{ items, unavailable }, ads] = await Promise.all([getStoreCatalog(), getAds('events')]);
  const catalog = items.filter(item => item.kind === 'ticket');
  return <Workspace title="Eventos y entradas" back={{ label: 'Portada', href: '/' }}>
    <nav aria-label="Tienda y eventos" className="flex flex-wrap gap-2">
      <Link href="/tienda" className={secondary}>Ver tienda</Link>
      <CartLink />
    </nav>
    <ExpoFeature onEventsPage />
    <CampaignPlacement ads={ads} placement="events" />
    <section aria-labelledby="event-tickets" className="space-y-4">
      <h2 id="event-tickets" className="text-2xl font-bold">Entradas disponibles</h2>
      {unavailable ? <p className={panel}>El catálogo de entradas no está disponible en este momento.</p> :
        catalog.length ? <TicketCards items={catalog} /> : <p className={panel}>Todavía no hay entradas para próximos eventos.</p>}
    </section>
  </Workspace>;
}

export async function TicketDetail({ slug }: { slug: string }) {
  const back = { label: 'Eventos y entradas', href: '/eventos' };
  const { items, unavailable } = await getStoreCatalog();
  if (unavailable) return <Workspace title={back.label} back={back}><DataUnavailable /></Workspace>;
  const item = items.find(value => value.kind === 'ticket' && value.slug === slug);
  if (!item) notFound();
  const image = httpsUrl(item.image_url);
  return <Workspace title={item.name} back={back}>
    <nav aria-label="Tienda" className="flex justify-end"><CartLink /></nav>
    <div className="grid gap-5 md:grid-cols-2">
      {image && <img src={image} alt={item.name} className="max-h-96 w-full rounded-2xl bg-white object-contain" />}
      <section className={panel}>
        {item.event_at && <p className="flex gap-2"><CalendarDays size={18} />{caracasDate(item.event_at)}</p>}
        {item.location && <p className="flex gap-2"><MapPin size={18} />{item.location}</p>}
        {item.description && <p className="whitespace-pre-wrap text-slate-700">{item.description}</p>}
        <p className="text-2xl font-bold text-blue-800">{money(item.price_minor / 100, item.currency)}</p>
        <AddToCart item={item} chooseQuantity />
      </section>
    </div>
  </Workspace>;
}
