'use client';

import { useActionState } from 'react';
import { updatePassword } from '../actions';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';

export function PasswordForm() {
  const [state, action, pending] = useActionState(updatePassword, {});
  return (
    <form action={action} className="space-y-4">
      <label className="block space-y-2">
        <span>Nueva contraseña</span>
        <Input name="password" type="password" autoComplete="new-password" minLength={8} required />
      </label>
      <label className="block space-y-2">
        <span>Confirma la contraseña</span>
        <Input name="confirmation" type="password" autoComplete="new-password" minLength={8} required />
      </label>
      {state.error && <p role="alert">{state.error}</p>}
      <Button disabled={pending}>{pending ? 'Guardando…' : 'Guardar contraseña'}</Button>
    </form>
  );
}
