import { useState } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { useEscape } from '../../../shared/hooks/useEscape';
import { isSupabaseConfigured, supabase } from '../../../shared/services/supabaseClient';

const translateAuthError = (error) => {
  const msg = (error?.message || '').toLowerCase();
  if (msg.includes('invalid login credentials')) return 'Correo o contraseña incorrectos.';
  if (msg.includes('email not confirmed')) return 'Confirma tu correo electrónico antes de iniciar sesión.';
  if (msg.includes('user already registered')) return 'Este correo ya está registrado. Inicia sesión.';
  if (msg.includes('password should be at least')) return 'La contraseña debe tener al menos 6 caracteres.';
  if (msg.includes('rate limit') || msg.includes('security purposes')) {
    return 'Demasiados intentos seguidos. Espera un momento e inténtalo de nuevo.';
  }
  return error?.message || 'Ocurrió un error al autenticar.';
};

export default function AuthModal({ onClose }) {
  const [register, setRegister] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  useEscape(onClose);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setInfo('');

    if (!isSupabaseConfigured || !supabase) {
      setError('Faltan las variables de Supabase en el archivo .env.');
      return;
    }

    const data = new FormData(e.currentTarget);
    const email = String(data.get('email') || '').trim();
    const password = String(data.get('password') || '');
    const name = String(data.get('name') || '').trim() || email.split('@')[0];

    setSubmitting(true);
    try {
      if (register) {
        const { data: res, error: signUpErr } = await supabase.auth.signUp({
          email,
          password,
          options: { data: { display_name: name } },
        });
        if (signUpErr) throw signUpErr;
        if (res.session) {
          onClose();
        } else {
          setInfo(
            '¡Cuenta creada! Revisa tu bandeja de entrada para confirmar tu correo y luego inicia sesión.',
          );
          setRegister(false);
        }
      } else {
        const { error: signInErr } = await supabase.auth.signInWithPassword({ email, password });
        if (signInErr) throw signInErr;
        onClose();
      }
    } catch (err) {
      setError(translateAuthError(err));
    } finally {
      setSubmitting(false);
    }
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
          Sincroniza tu apariencia, fondos personalizados, tareas, notas rápidas y playlists en la nube para acceder desde cualquier dispositivo.
        </p>
        {register && (
          <input name="name" required disabled={submitting} className="field w-full" placeholder="Nombre" />
        )}
        <input name="email" type="email" required disabled={submitting} className="field w-full" placeholder="Correo electrónico" />
        <input
          name="password"
          type="password"
          required
          minLength="6"
          disabled={submitting}
          className="field w-full"
          placeholder="Contraseña (mínimo 6 caracteres)"
        />
        {error && <p role="alert" className="text-xs text-red-300">{error}</p>}
        {info && <p role="status" className="text-xs text-accent">{info}</p>}
        <button type="submit" disabled={submitting} className="btn btn-accent w-full disabled:opacity-60">
          {submitting ? 'Procesando...' : register ? 'Crear cuenta' : 'Entrar'}
        </button>
        <button
          type="button"
          disabled={submitting}
          className="w-full text-xs underline opacity-80 hover:text-accent hover:opacity-100"
          onClick={() => {
            setError('');
            setInfo('');
            setRegister(!register);
          }}
        >
          {register ? 'Ya tengo cuenta' : 'Crear una cuenta nueva'}
        </button>
      </form>
    </div>,
    document.body,
  );
}
