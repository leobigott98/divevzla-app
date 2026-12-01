import Link from 'next/link';
import { getDiveLog, PHOTO_BUCKET, PHOTO_NAME, photoFolder } from '@/lib/dive-log';
import { getDivingCatalog } from '@/lib/diving-catalog';
import { DiveForm, PhotoForm } from '../DiveForm';
import { removeDive, removePhoto } from '../actions';

export default async function DivePage({ params, searchParams }: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ guardado?: string; error?: string }>;
}) {
  const { id } = await params;
  const { user, supabase, dive } = await getDiveLog(id);
  const [{ guardado, error }, catalog, photos] = await Promise.all([
    searchParams,
    dive.deleting_at ? null : getDivingCatalog().catch(() => null),
    dive.deleting_at ? null : supabase.storage.from(PHOTO_BUCKET).list(photoFolder(user.id, id), { limit: 100 }),
  ]);

  return (
    <main className="mx-auto max-w-2xl space-y-6 px-5 py-12">
      <Link href="/cuenta/bitacora" className="text-blue-700 underline">Volver a mi bitácora</Link>
      <h1 className="text-3xl font-bold">{dive.site_name}</h1>
      {error === 'eliminar' && <p role="alert" className="text-red-700">No se pudo completar la eliminación. Puedes volver a intentarlo.</p>}
      {!dive.deleting_at && (
        <>
          {guardado && <p role="status" className="text-green-800">Inmersión guardada.</p>}
          {!catalog && <p role="status">El catálogo no está disponible. Puedes conservar el sitio guardado o escribir otro.</p>}
          <DiveForm dive={dive} sites={catalog?.sites || []} />
          <section className="space-y-4 border-t pt-5">
            <h2 className="text-2xl font-semibold">Fotos privadas</h2>
            {error === 'foto' && <p role="alert" className="text-red-700">No se pudo eliminar la foto.</p>}
            {photos?.error && <p role="alert">No se pudieron cargar las fotos.</p>}
            <div className="grid grid-cols-2 gap-3">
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
      <form action={removeDive.bind(null, id)} className="space-y-3 border-t pt-5">
        <label className="flex items-start gap-2">
          <input type="checkbox" name="confirm" required className="mt-1" />
          <span>Confirmo que quiero eliminar esta inmersión y sus fotos.</span>
        </label>
        <button className="rounded-md border border-red-300 px-4 py-2 font-medium text-red-700">{dive.deleting_at ? 'Reintentar eliminación' : 'Eliminar inmersión'}</button>
      </form>
    </main>
  );
}
