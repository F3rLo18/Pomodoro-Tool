import { useCallback, useState } from 'react';
import { LogOut, RefreshCw, User } from 'lucide-react';
import { useEscape } from '../../../shared/hooks/useEscape';
import { useLocalStorage } from '../../../shared/hooks/useLocalStorage';
import AuthModal from './AuthModal';

export default function AccountMenu() {
  const [user, setUser] = useLocalStorage('user', null);
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState('');
  const close = useCallback(() => setOpen(false), []);
  useEscape(close, open);

  return (
    <div className="relative">
      <button className="btn glass flex items-center gap-2 whitespace-nowrap" onClick={() => { setMessage(''); setOpen(!open); }}>
        <User size={15} />{user ? user.name : 'Iniciar sesión'}
      </button>
      {open && !user && <AuthModal onClose={close} onLogin={setUser} />}
      {open && user && (
        <div className="glass absolute right-0 z-40 mt-2 w-56 space-y-1 rounded-xl p-2 text-sm">
          <button className="btn flex w-full gap-2" onClick={() => setMessage(user.email)}><User size={15} />Perfil</button>
          <button className="btn flex w-full gap-2" onClick={() => setMessage('Aún no hay servidor: tus datos siguen en este navegador.')}>
            <RefreshCw size={15} />Sincronizar
          </button>
          <button className="btn flex w-full gap-2 text-red-300" onClick={() => { setUser(null); close(); }}><LogOut size={15} />Cerrar sesión</button>
          {message && <p className="px-3 py-1 text-xs text-slate-300">{message}</p>}
        </div>
      )}
    </div>
  );
}
