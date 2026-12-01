import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { areas, getAccount } from '@/lib/account';

export default async function AccountArea({ params }: { params: Promise<{ area: string }> }) {
  const { area } = await params;
  if (!Object.hasOwn(areas, area)) notFound();

  const section = areas[area as keyof typeof areas];
  const { profile } = await getAccount();
  if (!profile || !section.roles.includes(profile.role)) redirect('/cuenta?error=permisos');

  return (
    <main className="mx-auto max-w-2xl space-y-5 px-4 py-12">
      <Link href="/cuenta" className="text-blue-700 underline">Volver a mi cuenta</Link>
      <h1 className="text-3xl font-bold">{section.title}</h1>
      {area === 'administracion'
        ? <Link href="/cuenta/administracion/moderacion" className="inline-block rounded-lg bg-blue-700 px-4 py-2 font-medium text-white">Moderar comentarios</Link>
        : <p>Las herramientas de esta área se incorporarán en las próximas etapas.</p>}
    </main>
  );
}
