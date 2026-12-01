import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Clock3, MapPin, Waves } from 'lucide-react';
import { getPublicDiver } from '@/lib/diver-profile';
import { getDiveInteractions } from '@/lib/dive-interactions';
import { DiveInteractions } from '../DiveInteractions';
import { PageBanner } from '../../components/PageBanner';
import { CatalogCarousel } from '../../components/CatalogCarousel';

export const dynamic = 'force-dynamic';

export default async function DiverPage({ params }: { params: Promise<{ handle: string }> }) {
  const { handle } = await params;
  const profile = await getPublicDiver(handle);
  if (!profile) notFound();
  const { signedIn, interactions } = await getDiveInteractions(handle, profile.dives.map(dive => dive.id));

  const stats = [
    { title: 'Inmersiones compartidas', value: profile.dive_count, icon: Waves },
    { title: 'Sitios registrados', value: profile.site_count, icon: MapPin },
    { title: 'Minutos bajo el agua', value: profile.duration_min, icon: Clock3 },
  ];

  return (
    <main className="min-h-screen bg-slate-50">
      <PageBanner title={profile.display_name} subtitle={profile.location || undefined} back={{ href: '/', label: 'Dive Vzla' }}>
        <p className="text-cyan-200">@{profile.handle}</p>
      </PageBanner>
      <div className="mx-auto max-w-6xl space-y-9 px-5 py-9 sm:px-9">
        <dl className="grid gap-3 sm:grid-cols-3">
          {stats.map(({ title, value, icon: Icon }) => (
            <div key={title} className="rounded-2xl border bg-white p-5 shadow-sm">
              <dt className="flex items-center gap-2 font-medium text-slate-600"><Icon size={18} className="text-blue-700" />{title}</dt>
              <dd className="mt-2 text-3xl font-bold tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
        {profile.bio && <section className="space-y-3 rounded-2xl bg-blue-50 p-6"><h2 className="text-xl font-bold">Sobre mí</h2><p className="whitespace-pre-wrap break-words text-slate-700">{profile.bio}</p></section>}
        <section className="space-y-5">
          <div>
            <h2 className="text-3xl font-bold">Inmersiones compartidas</h2>
            {profile.dive_count > profile.dives.length && <p className="mt-1 text-sm text-slate-600">Se muestran las {profile.dives.length} más recientes.</p>}
          </div>
          {!profile.dives.length && <p className="rounded-xl border border-dashed bg-white p-6">Todavía no hay inmersiones compartidas.</p>}
          <div className="grid gap-5 lg:grid-cols-2">
            {profile.dives.map(dive => {
              const photos = dive.photos.map((name, index) => <img key={name} src={`/buceadores/${profile.handle}/fotos/${dive.id}/${name}`} alt={`Foto ${index + 1} de ${dive.site_name}`} loading="lazy" className="h-64 w-full object-cover" />);
              return (
                <article key={dive.id} id={dive.id} className="min-w-0 rounded-2xl border bg-white shadow-sm">
                  {!!photos.length && <div className="overflow-hidden rounded-t-2xl">{photos.length > 1 ? <CatalogCarousel label={`Fotos de ${dive.site_name}`}>{photos}</CatalogCarousel> : photos}</div>}
                  <div className="space-y-3 p-5">
                    <time dateTime={dive.dive_date} className="text-sm text-slate-600">{dive.dive_date.split('-').reverse().join('/')}</time>
                    <h3 className="break-words text-xl font-bold">{dive.site_slug ? <Link className="hover:underline" href={`/sitios/${dive.site_slug}`}>{dive.site_name}</Link> : dive.site_name}</h3>
                    <p className="flex gap-4 text-sm font-medium text-blue-800"><span>{dive.depth_m} m de profundidad</span><span>{dive.duration_min} min</span></p>
                    {dive.caption && <p className="whitespace-pre-wrap break-words text-slate-700">{dive.caption}</p>}
                    {interactions?.[dive.id] && <DiveInteractions handle={handle} diveId={dive.id} summary={interactions[dive.id]} signedIn={signedIn} />}
                  </div>
                </article>
              );
            })}
          </div>
          {!interactions && <p role="status" className="text-sm text-slate-600">Los comentarios y Me gusta no están disponibles en este momento.</p>}
        </section>
      </div>
    </main>
  );
}
