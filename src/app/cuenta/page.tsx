import Link from 'next/link';
import { areas, getAccount } from '@/lib/account';
import { signOut } from '../auth/actions';

const roles: Record<string, string> = {
  diver: 'Buceador',
  partner: 'Aliado',
  editor: 'Editor',
  admin: 'Administrador',
};

export default async function AccountPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { user, profile } = await getAccount();
  const { error } = await searchParams;

  return (
    <main className="mx-auto max-w-2xl space-y-5 px-4 py-12">
      <Link href="/" className="text-blue-700 underline">Volver a la portada</Link>
      <h1 className="text-3xl font-bold">Mi cuenta</h1>
      <p>{profile?.display_name || user.email}</p>
      <Link href="/cuenta/bitacora" className="text-blue-700 underline">Mi bitácora privada</Link>
      {profile ? (
        <>
          <p>{roles[profile.role]}</p>
          <ul className="space-y-2">
            {Object.entries(areas).filter(([, area]) => area.roles.includes(profile.role)).map(([slug, area]) => (
              <li key={slug}><Link className="text-blue-700 underline" href={`/cuenta/${slug}`}>{area.title}</Link></li>
            ))}
          </ul>
        </>
      ) : <p role="alert">El perfil de la cuenta no está disponible.</p>}
      {error === 'permisos' && <p role="alert">Tu cuenta no tiene acceso a esa área.</p>}
      {error === 'salir' && <p role="alert">No pudimos cerrar la sesión. Intenta de nuevo.</p>}
      <form action={signOut}><button className="rounded-md bg-blue-700 px-4 py-2 text-white">Cerrar sesión</button></form>
    </main>
  );
}
