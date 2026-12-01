import Link from 'next/link';
import { getDiveLog, PHOTO_BUCKET, PHOTO_NAME, photoFolder } from '@/lib/dive-log';
import { getDivingCatalog } from '@/lib/diving-catalog';
import { DiveForm, PhotoForm } from '../DiveForm';
import { PageBanner } from '../../../components/PageBanner';
import { DivePublicationForm } from '../../perfil/ProfileForm';
import { removeDive, removePhoto } from '../actions';

export default async function DivePage({ params, searchParams }: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ guardado?: string; error?: string; publicacion?: string }>;
}) {
  const { id } = await params;
  const { user, supabase, dive } = await getDiveLog(id);
  const [{ guardado, error, publicacion }, catalog, photos] = await Promise.all([
    searchParams,
    dive.deleting_at ? null : getDivingCatalog().catch(() => null),
    dive.deleting_at ? null : supabase.storage.from(PHOTO_BUCKET).list(photoFolder(user.id, id), { limit: 100 }),
  ]);

  return (
    <main className="min-h-screen bg-slate-50">
      <PageBanner title={dive.site_name} subtitle={dive.dive_date.split('-').reverse().join('/') + ' · ' + dive.depth_m + ' m · ' + dive.duration_min + ' min'} back={{ href: '/cuenta/bitacora', label: 'Mi bitácora' }} />
      <div className="relative mx-auto -mt-7 max-w-6xl space-y-5 px-5 pb-12 sm:px-9">
        {error === 'eliminar' && <p role="alert" className="text-red-700">No se pudo completar la eliminación. Puedes volver a intentarlo.</p>}
        {!dive.deleting_at && (
          <>
            {guardado && <p role="status" className="text-green-800">Inmersión guardada.</p>}
            {!catalog && <p role="status">El catálogo no está disponible. Puedes conservar el sitio guardado o escribir otro.</p>}
            <div className="grid gap-5 lg:grid-cols-[1.25fr_1fr]">
              <section className="space-y-4 rounded-2xl border bg-white p-5 shadow-sm">
                <h2 className="text-2xl font-bold">Datos de la inmersión</h2>
                <DiveForm dive={dive} sites={catalog?.sites || []} />
              </section>
              <section className="space-y-4 rounded-2xl border bg-blue-50 p-5 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-xl font-bold">Compartir en mi perfil</h2>
                  <span className="rounded-full bg-white px-3 py-1 text-xs font-medium">{dive.published_at ? 'Compartida' : 'Privada'}</span>
                </div>
                <p className="text-sm text-slate-700">Al publicar se muestran el sitio, la fecha, la profundidad y la duración. Tus notas se mantienen privadas.</p>
                <Link href="/cuenta/perfil" className="text-sm text-blue-700 underline">Configurar perfil público</Link>
                {publicacion && <p role="status" className="text-sm text-green-800">{publicacion === 'publicada' ? 'Inmersión compartida.' : 'Inmersión privada.'}</p>}
                <DivePublicationForm key={dive.published_at || 'private'} id={id} published={!!dive.published_at} photos={dive.photos_public} caption={dive.public_caption} />
              </section>
            </div>
            <section className="space-y-4 rounded-2xl border bg-white p-5">
              <h2 className="text-2xl font-semibold">Fotos privadas</h2>
              {error === 'foto' && <p role="alert" className="text-red-700">No se pudo eliminar la foto.</p>}
              {photos?.error && <p role="alert">No se pudieron cargar las fotos.</p>}
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {photos?.data?.filter(photo => PHOTO_NAME.test(photo.name)).map((photo, index) => (
                  <figure key={photo.name}>
                    <img src={`/cuenta/bitacora/${id}/foto/${photo.name}`} alt={`Foto ${index + 1} de la inmersión`} className="aspect-square w-full rounded-lg object-cover" loading="lazy" />
                    <form action={removePhoto.bind(null, id, photo.name)} className="mt-1">
                      <button className="text-sm text-red-700 underline" aria-label={`Eliminar foto ${index + 1}`}>Eliminar foto</button>
                    </form>
                  </figure>
                ))}
              </div>
              <PhotoForm id={id} />
            </section>
          </>
        )}
        <form action={removeDive.bind(null, id)} className="space-y-3 rounded-2xl border bg-white p-5">
          <label className="flex items-start gap-2">
            <input type="checkbox" name="confirm" required className="mt-1" />
            <span>Confirmo que quiero eliminar esta inmersión y sus fotos.</span>
          </label>
          <button className="rounded-md border border-red-300 px-4 py-2 font-medium text-red-700">{dive.deleting_at ? 'Reintentar eliminación' : 'Eliminar inmersión'}</button>
        </form>
      </div>
    </main>
  );
}
