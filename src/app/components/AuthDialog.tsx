import { useActionState, useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from './ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { submitAuth } from '../auth/actions';

type Mode = 'signin' | 'signup' | 'recover';

const titles: Record<Mode, string> = {
  signin: 'Iniciar sesión',
  signup: 'Crear cuenta',
  recover: 'Recuperar acceso',
};

export function AuthDialog({ type, purpose, onClose }: { type: 'signin' | 'signup'; purpose?: string; onClose: () => void }) {
  const [mode, setMode] = useState<Mode>(type);
  return (
    <Dialog open onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{titles[mode]}</DialogTitle>
          <DialogDescription>
            {mode === 'recover' ? 'Te enviaremos un enlace por correo.' : purpose === 'aliados' ?
              'Usa tu cuenta de Dive Vzla para registrar tu centro de buceo o tienda.' : 'Usa tu correo para acceder a Dive Vzla.'}
          </DialogDescription>
        </DialogHeader>
        <AuthForm key={mode} mode={mode} purpose={purpose} onChangeMode={setMode} />
      </DialogContent>
    </Dialog>
  );
}

function AuthForm({ mode, purpose, onChangeMode }: { mode: Mode; purpose?: string; onChangeMode: (mode: Mode) => void }) {
  const [state, action, pending] = useActionState(
    (_previous: { error?: string; message?: string }, form: FormData) => submitAuth(mode, form),
    {},
  );

  return (
    <form action={action} className="space-y-4">
      {purpose === 'aliados' && <input type="hidden" name="purpose" value={purpose} />}
      {mode === 'signup' && (
        <label className="block space-y-2">
          <span>Nombre</span>
          <Input name="name" autoComplete="name" maxLength={100} required />
        </label>
      )}
      <label className="block space-y-2">
        <span>Correo electrónico</span>
        <Input name="email" type="email" autoComplete="email" required />
      </label>
      {mode !== 'recover' && (
        <label className="block space-y-2">
          <span>Contraseña</span>
          <Input name="password" type="password" autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} minLength={mode === 'signup' ? 8 : undefined} required />
        </label>
      )}
      {state.error && <p role="alert" className="text-sm text-red-700">{state.error}</p>}
      {state.message && <p role="status" className="text-sm">{state.message}</p>}
      <Button type="submit" disabled={pending} className="w-full">
        {pending ? 'Procesando…' : mode === 'recover' ? 'Enviar enlace' : titles[mode]}
      </Button>
      <div className="flex flex-wrap gap-4 text-sm">
        <button type="button" className="text-blue-700 underline" onClick={() => onChangeMode(mode === 'signin' ? 'signup' : 'signin')}>
          {mode === 'signin' ? 'Crear cuenta' : 'Volver a iniciar sesión'}
        </button>
        {mode === 'signin' && (
          <button type="button" className="text-blue-700 underline" onClick={() => onChangeMode('recover')}>
            Olvidé mi contraseña
          </button>
        )}
      </div>
    </form>
  );
}
