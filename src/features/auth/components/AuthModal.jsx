import { useState } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { useEscape } from '../../../shared/hooks/useEscape';

export default function AuthModal({ onClose, onLogin }) {
  const [register, setRegister] = useState(false);
  useEscape(onClose);

  const submit = (e) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const email = data.get('email');
    onLogin({ email, name: data.get('name') || email.split('@')[0] });
    onClose();
  };

  return createPortal(
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4 backdrop-blur-sm" onClick={onClose}>
      <form
        onSubmit={submit}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        className="glass w-full max-w-lg space-y-4 rounded-2xl p-6 text-sm shadow-2xl"
      >
        <div className="flex justify-between text-base font-semibold">
          {register ? 'Crear cuenta' : 'Iniciar sesión'}
          <button type="button" aria-label="Cerrar" onClick={onClose}><X size={18} /></button>
        </div>
        <p className="text-slate-300">
          Con una cuenta se sincronizarán tu apariencia, tareas y playlists. Por ahora es una demostración: nada sale de este navegador.
        </p>
        {register && <input name="name" required className="field w-full" placeholder="Nombre" />}
        <input name="email" type="email" required className="field w-full" placeholder="Correo" />
        <input name="password" type="password" required minLength="6" className="field w-full" placeholder="Contraseña" />
        <button className="btn btn-accent w-full">{register ? 'Crear cuenta' : 'Entrar'}</button>
        <button type="button" className="w-full text-xs underline" onClick={() => setRegister(!register)}>
          {register ? 'Ya tengo cuenta' : 'Crear una cuenta nueva'}
        </button>
      </form>
    </div>,
    document.body,
  );
}
