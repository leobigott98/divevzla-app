'use server';

import { redirect } from 'next/navigation';
import { accountDestination } from '@/lib/auth-destination';
import { getSupabase } from '@/lib/supabase/server';

const confirmationUrl = () => new URL(
  '/auth/confirm',
  process.env.APP_URL || 'http://localhost:3000',
).toString();

export async function submitAuth(mode: 'signin' | 'signup' | 'recover', form: FormData): Promise<{ error?: string; message?: string }> {
  if (!['signin', 'signup', 'recover'].includes(mode)) return { error: 'Acción inválida.' };

  const email = String(form.get('email') ?? '').trim();
  const password = String(form.get('password') ?? '');
  const name = String(form.get('name') ?? '').trim();
  const purpose = form.get('purpose');
  const destination = accountDestination(purpose);
  if (!email) return { error: 'Ingresa tu correo.' };
  if (mode === 'signup' && (!name || name.length > 100 || password.length < 8)) {
    return { error: 'Indica tu nombre y una contraseña de al menos ocho caracteres.' };
  }

  const supabase = await getSupabase();
  if (mode === 'recover') {
    const redirectTo = new URL(confirmationUrl());
    redirectTo.searchParams.set('flow', 'recovery');
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: redirectTo.toString(),
    });
    if (error?.status === 429) return { error: 'Espera unos minutos antes de volver a intentarlo.' };
    if (error && error.code !== 'user_not_found') return { error: 'No pudimos procesar la solicitud. Intenta de nuevo.' };
    return { message: 'Si existe una cuenta con ese correo, recibirás un enlace para recuperar el acceso.' };
  }
  if (mode === 'signup') {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { display_name: name, ...(purpose === 'aliados' && { signup_destination: 'aliados' }) },
        emailRedirectTo: confirmationUrl(),
      },
    });
    if (error?.status === 429) return { error: 'Espera unos minutos antes de volver a intentarlo.' };
    if (error && error.code !== 'user_already_exists') return { error: 'No pudimos completar el registro. Revisa los datos e intenta de nuevo.' };
    if (data.session) redirect(destination);
    return { message: 'Revisa tu correo para confirmar la cuenta.' };
  }

  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error?.code === 'email_not_confirmed') return { error: 'Confirma tu correo antes de iniciar sesión.' };
  if (error?.status === 429) return { error: 'Espera unos minutos antes de volver a intentarlo.' };
  if (error) return { error: 'No pudimos iniciar sesión. Revisa tu correo y contraseña.' };
  redirect(destination);
}

export async function signOut() {
  const supabase = await getSupabase();
  const { error } = await supabase.auth.signOut({ scope: 'local' });
  if (error) redirect('/cuenta?error=salir');
  redirect('/');
}

export async function updatePassword(_previous: { error?: string }, form: FormData): Promise<{ error?: string }> {
  const password = String(form.get('password') ?? '');
  if (password.length < 8) return { error: 'Usa al menos ocho caracteres.' };
  if (password !== form.get('confirmation')) return { error: 'Las contraseñas deben coincidir.' };

  const supabase = await getSupabase();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: 'Solicita un nuevo enlace de recuperación.' };
  const { error } = await supabase.auth.updateUser({ password });
  if (error) return { error: 'No pudimos cambiar la contraseña. Solicita un enlace nuevo o prueba otra contraseña.' };
  redirect('/cuenta');
}
