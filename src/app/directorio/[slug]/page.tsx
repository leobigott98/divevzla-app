import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Globe, Instagram, Mail, MapPin, MessageCircle, Phone, Waves } from 'lucide-react';
import { contactChannels, organizationKinds, type ContactChannel } from '@/lib/business';
import { contactHref, getDirectory, providerContacts } from '@/lib/dive-directory';
import { getDivingCatalog } from '@/lib/diving-catalog';
import { ContactLink } from '../../components/ContactLink';
import { PageBanner } from '../../components/PageBanner';

export default async function ProviderPage({ params }: { params: Promise<{ slug: string }> }) {
  const [{ slug }, providers] = await Promise.all([params, getDirectory()]);
  const provider = providers.find(item => item.slug === slug);
  if (!provider) notFound();
  const destination = provider.destinationSlug ? (await getDivingCatalog()).destinations.find(item => item.slug === provider.destinationSlug) : undefined;
  const values = providerContacts(provider);
  const icons = { instagram: Instagram, phone: Phone, email: Mail, whatsapp: MessageCircle, website: Globe };
  const contacts = (Object.keys(icons) as ContactChannel[]).flatMap(channel => {
    const value = values[channel];
    const href = contactHref(provider, channel);
    if (!value || !href) return [];
    const display = channel === 'instagram' ? '@' + value.split('/').filter(Boolean).at(-1) :
      channel === 'website' ? new URL(href).hostname : value;
    return [{ href, channel, label: contactChannels[channel], display, Icon: icons[channel] }];
  });

  return (
    <main className="min-h-screen bg-slate-50">
      <PageBanner title={provider.name} subtitle={provider.specialty} back={{ href: '/directorio', label: 'Todo el directorio' }} />
      <div className="relative mx-auto -mt-7 grid max-w-6xl gap-5 px-5 pb-12 sm:px-9 lg:grid-cols-[1fr_1.5fr]">
        <section className="space-y-4 rounded-2xl border bg-white p-6 shadow-sm">
          <div className="grid h-44 place-items-center rounded-xl bg-slate-50 p-4">{provider.logoPath ? <img src={provider.logoPath} alt={`Logo de ${provider.name}`} className="max-h-36 w-full max-w-60 object-contain" /> : <Waves size={54} className="text-blue-700" />}</div>
          {provider.kind && <p className="text-sm font-semibold text-blue-800">{organizationKinds[provider.kind]}</p>}
          {provider.location && <p className="flex items-center gap-2 text-slate-700"><MapPin size={18} className="text-blue-700" />{provider.location}</p>}
          {destination && <Link href={`/destinos/${destination.slug}`} className="font-semibold text-blue-800 underline">Explorar destino</Link>}
        </section>
        <section className="space-y-4 rounded-2xl border bg-white p-6 shadow-sm">
          <h2 className="text-2xl font-bold">Contacto</h2>
          {contacts.length ? <ul className="space-y-3">{contacts.map(({ href, channel, label, display, Icon }) => (
            <li key={channel}><ContactLink href={href} slug={slug} channel={channel} className="flex items-center gap-3 rounded-lg border border-blue-100 p-3 hover:bg-blue-50">
              <Icon size={21} className="shrink-0 text-blue-700" /><span className="min-w-0"><strong className="block">{label}</strong><span className="break-words text-sm text-slate-700">{display}</span></span>
            </ContactLink></li>
          ))}</ul> : <p>Este aliado todavía no tiene canales de contacto publicados.</p>}
        </section>
      </div>
    </main>
  );
}
