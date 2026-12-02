import Link from 'next/link';
import { BookOpen, Building2, ChevronRight, ShieldCheck, ShoppingBag, UserRound } from 'lucide-react';
import { areas, getAccount } from '@/lib/account';
import { signOut } from '../auth/actions';
import { PageBanner } from '../components/PageBanner';

const roles: Record<string, string> = {
  diver: 'Buceador', partner: 'Aliado', editor: 'Editor', admin: 'Administrador',
};

export default async function AccountPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const [{ user, profile }, { error }] = await Promise.all([getAccount(), searchParams]);
  const available = profile ? Object.entries(areas).filter(([, area]) => area.roles.includes(profile.role)) : [];

  return (
    <main className="min-h-screen bg-slate-50">
      <PageBanner title="Mi cuenta" subtitle={profile?.display_name || user.email} back={{ href: '/', label: 'Portada' }}>
        {profile && <span className="inline-flex items-center gap-2 rounded-full border border-cyan-300/40 px-4 py-2 text-sm text-cyan-100"><UserRound size={16} />{roles[profile.role]}</span>}
      </PageBanner>
      <div className="mx-auto max-w-6xl space-y-7 px-5 pb-12 sm:px-9">
        <div className="relative -mt-7 grid gap-4 sm:grid-cols-2">
          <Link href="/cuenta/bitacora" className="group space-y-3 rounded-2xl border bg-white p-6 shadow-sm hover:border-blue-500">
            <BookOpen className="text-blue-700" />
            <h2 className="flex items-center justify-between text-xl font-bold">Mi bitácora privada <ChevronRight size={18} /></h2>
            <p className="text-slate-600">Registra inmersiones, añade fotos y consulta tu historial.</p>
          </Link>
          <Link href="/cuenta/perfil" className="group space-y-3 rounded-2xl border bg-white p-6 shadow-sm hover:border-blue-500">
            <UserRound className="text-blue-700" />
            <h2 className="flex items-center justify-between text-xl font-bold">Mi perfil de buceador <ChevronRight size={18} /></h2>
            <p className="text-slate-600">Edita tu presentación y revisa el enlace de tu perfil público.</p>
          </Link>
          <Link href="/cuenta/aliados" className="group space-y-3 rounded-2xl border bg-white p-6 shadow-sm hover:border-blue-500">
            <Building2 className="text-blue-700" />
            <h2 className="flex items-center justify-between text-xl font-bold">Portal de aliados <ChevronRight size={18} /></h2>
            <p className="text-slate-600">Envía la solicitud para registrar tu centro o tienda desde esta cuenta y gestiona su ficha.</p>
          </Link>
          <Link href="/cuenta/pedidos" className="group space-y-3 rounded-2xl border bg-white p-6 shadow-sm hover:border-blue-500">
            <ShoppingBag className="text-blue-700" />
            <h2 className="flex items-center justify-between text-xl font-bold">Mis solicitudes <ChevronRight size={18} /></h2>
            <p className="text-slate-600">Consulta tus solicitudes de productos y entradas.</p>
          </Link>
        </div>
        {!!available.length && <section className="rounded-2xl border bg-white p-6">
          <h2 className="mb-3 text-lg font-bold">Áreas de trabajo</h2>
          <ul className="flex flex-wrap gap-4">{available.map(([slug, area]) => <li key={slug}><Link href={`/cuenta/${slug}`} className="text-blue-700 underline">{area.title}</Link></li>)}</ul>
        </section>}
        {error === 'permisos' && <p role="alert">Tu cuenta no tiene acceso a esa área.</p>}
        {error === 'salir' && <p role="alert">No pudimos cerrar la sesión. Intenta de nuevo.</p>}
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border bg-white p-5">
          <p className="flex items-center gap-2 text-sm text-slate-700"><ShieldCheck size={18} className="text-blue-700" />{user.email}</p>
          <form action={signOut}><button className="rounded-lg border px-4 py-2 font-medium">Cerrar sesión</button></form>
        </div>
      </div>
    </main>
  );
}
