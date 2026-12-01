import { redirect } from 'next/navigation';
import { getSupabase } from '@/lib/supabase/server';
import { PasswordForm } from './PasswordForm';

export default async function RecoveryPage() {
  const supabase = await getSupabase();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/?auth=invalid');

  return (
    <main className="mx-auto max-w-md space-y-6 px-4 py-12">
      <h1 className="text-2xl font-bold">Restablecer contraseña</h1>
      <PasswordForm />
    </main>
  );
}
