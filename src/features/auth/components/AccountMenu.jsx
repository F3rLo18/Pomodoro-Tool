import { useCallback, useEffect, useRef, useState } from 'react';
import { Cloud, LogOut, RefreshCw, User, X } from 'lucide-react';
import { useAuth } from '../../../shared/context/AuthContext';
import { useEscape } from '../../../shared/hooks/useEscape';
import AuthModal from './AuthModal';

export default function AccountMenu() {
  const { user, loading, syncStatus, syncMessage, syncNow, signOut } = useAuth();
  const [open, setOpen] = useState(false);
  const menuRef = useRef(null);
  const triggerRef = useRef(null);
  const close = useCallback(() => setOpen(false), []);

  useEscape(close, open && Boolean(user));

  useEffect(() => {
    if (!open || !user) return undefined;
    const onPointerDown = (e) => {
      if (menuRef.current?.contains(e.target) || triggerRef.current?.contains(e.target)) return;
      setOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [open, user]);

  const tabIndex = open && user ? 0 : -1;

  return (
    <div data-tour="account" className="relative">
      <button
        ref={triggerRef}
        type="button"
        disabled={loading}
        className="btn glass flex items-center gap-1.5 whitespace-nowrap !px-3 !py-1.5 text-xs transition-all duration-300 ease-out lg:gap-2 lg:!px-4 lg:!py-2 lg:text-sm"
        onClick={() => setOpen((o) => !o)}
      >
        <User size={15} className="shrink-0" />
        <span className="max-w-[5.75rem] truncate lg:max-w-none">{user ? user.name : 'Iniciar sesión'}</span>
        {user && (
          <span
            title={syncMessage || 'Sesión activa'}
            className={`h-2 w-2 rounded-full ${
              syncStatus === 'error'
                ? 'bg-red-400'
                : syncStatus === 'syncing'
                  ? 'animate-pulse bg-amber-300'
                  : 'bg-emerald-400'
            }`}
          />
        )}
      </button>

      {open && !user && <AuthModal onClose={close} />}

      <div
        ref={menuRef}
        aria-hidden={!(open && user)}
        className={`glass absolute right-0 z-40 mt-2 w-64 max-w-[calc(100vw-1.5rem)] origin-top-right space-y-2 overflow-hidden rounded-2xl p-3 text-sm shadow-2xl transition-all duration-300 ease-out ${
          open && user
            ? 'pointer-events-auto translate-y-0 scale-100 opacity-100'
            : 'pointer-events-none translate-y-2 scale-95 opacity-0'
        }`}
      >
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="truncate font-semibold">{user?.name}</p>
            <p className="truncate text-xs opacity-70">{user?.email}</p>
          </div>
          <button type="button" tabIndex={tabIndex} aria-label="Cerrar menú de cuenta" onClick={close}>
            <X size={15} />
          </button>
        </div>

        <p className="flex items-center gap-1.5 text-xs opacity-80">
          <Cloud size={13} className="shrink-0 text-accent" />
          <span>{syncMessage || 'Sesión conectada con Supabase'}</span>
        </p>

        <hr className="border-t border-[var(--primary-border)]" />

        <button
          type="button"
          tabIndex={tabIndex}
          disabled={syncStatus === 'syncing'}
          className="btn glass flex w-full items-center justify-center gap-2 text-xs disabled:opacity-60"
          onClick={syncNow}
        >
          <RefreshCw size={14} className={syncStatus === 'syncing' ? 'animate-spin' : ''} />
          {syncStatus === 'syncing' ? 'Sincronizando...' : 'Sincronizar ahora'}
        </button>
        <button
          type="button"
          tabIndex={tabIndex}
          className="btn glass flex w-full items-center justify-center gap-2 text-xs text-red-300"
          onClick={async () => {
            await signOut();
            close();
          }}
        >
          <LogOut size={14} />Cerrar sesión
        </button>
      </div>
    </div>
  );
}
