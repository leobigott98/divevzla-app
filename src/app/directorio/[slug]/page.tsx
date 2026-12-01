import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Instagram, Mail, MapPin, Phone, Waves } from 'lucide-react';
import { getDirectory, providerContacts } from '@/lib/dive-directory';
import { getDivingCatalog } from '@/lib/diving-catalog';
import { PageBanner } from '../../components/PageBanner';

export default async function ProviderPage({ params }: { params: Promise<{ slug: string }> }) {
  const [{ slug }, providers] = await Promise.all([params, getDirectory()]);
  const provider = providers.find(item => item.slug === slug);
  if (!provider) notFound();
  const destination = provider.destinationSlug ? (await getDivingCatalog()).destinations.find(item => item.slug === provider.destinationSlug) : undefined;
  const { instagram, phone, email } = providerContacts(provider);
  const contacts = [
    { href: instagram, label: 'Instagram', display: instagram && '@' + instagram.split('/').filter(Boolean).at(-1), icon: Instagram },
    { href: phone && 'tel:' + phone, label: 'Teléfono', display: phone, icon: Phone },
    { href: email && 'mailto:' + email, label: 'Correo', display: email, icon: Mail },
  ];

  return (
    <main className="min-h-screen bg-slate-50">
      <PageBanner title={provider.name} subtitle={provider.specialty} back={{ href: '/directorio', label: 'Todo el directorio' }} />
      <div className="relative mx-auto -mt-7 grid max-w-6xl gap-5 px-5 pb-12 sm:px-9 lg:grid-cols-[1fr_1.5fr]">
        <section className="space-y-4 rounded-2xl border bg-white p-6 shadow-sm">
          <div className="grid h-44 place-items-center rounded-xl bg-slate-50 p-4">{provider.logoPath ? <img src={provider.logoPath} alt={`Logo de ${provider.name}`} className="max-h-36 w-full max-w-60 object-contain" /> : <Waves size={54} className="text-blue-700" />}</div>
          {provider.location && <p className="flex items-center gap-2 text-slate-700"><MapPin size={18} className="text-blue-700" />{provider.location}</p>}
          {destination && <Link href={`/destinos/${destination.slug}`} className="font-semibold text-blue-800 underline">Explorar destino</Link>}
        </section>
        <section className="space-y-4 rounded-2xl border bg-white p-6 shadow-sm">
          <h2 className="text-2xl font-bold">Contacto</h2>
          {contacts.some(contact => contact.href) ? <ul className="space-y-3">{contacts.map(({ href, label, display, icon: Icon }) => href && (
            <li key={label}><a href={href} className="flex items-center gap-3 rounded-lg border border-blue-100 p-3 hover:bg-blue-50">
              <Icon size={21} className="shrink-0 text-blue-700" /><span className="min-w-0"><strong className="block">{label}</strong><span className="break-words text-sm text-slate-700">{display}</span></span>
            </a></li>
          ))}</ul> : <p>Este aliado todavía no tiene canales de contacto publicados.</p>}
        </section>
      </div>
    </main>
  );
}
