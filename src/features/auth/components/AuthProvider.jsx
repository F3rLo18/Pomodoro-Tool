import { useCallback, useEffect, useRef, useState } from 'react';
import { AuthContext } from '../../../shared/context/AuthContext';
import { storageService } from '../../../shared/services/storageService';
import { isSupabaseConfigured, supabase } from '../../../shared/services/supabaseClient';
import { cloudSyncService } from '../services/cloudSyncService';

const formatSyncError = (err) => {
  const code = err?.code || '';
  const msg = err?.message || '';
  if (code === '42P01' || code === 'PGRST205' || msg.includes('user_workspaces')) {
    return 'Falta ejecutar el script SQL inicial en el SQL Editor de Supabase.';
  }
  return 'No se pudo sincronizar con la nube en este momento.';
};

const toProfile = (authUser) => {
  if (!authUser) return null;
  const email = authUser.email || '';
  const name =
    authUser.user_metadata?.display_name ||
    authUser.user_metadata?.name ||
    email.split('@')[0] ||
    'Usuario';
  return { id: authUser.id, email, name };
};

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(isSupabaseConfigured);
  const [syncStatus, setSyncStatus] = useState('idle');
  const [syncMessage, setSyncMessage] = useState('');
  const debounceRef = useRef(null);
  const hydratedUserRef = useRef(null);

  const runInitialSync = useCallback(async (userId) => {
    if (!userId) return;
    setSyncStatus('syncing');
    setSyncMessage('Sincronizando datos...');
    try {
      await cloudSyncService.pullOrSeedWorkspace(userId);
      hydratedUserRef.current = userId;
      setSyncStatus('synced');
      setSyncMessage('Datos sincronizados con la nube.');
    } catch (err) {
      console.warn('Error al sincronizar desde Supabase:', err);
      hydratedUserRef.current = userId;
      setSyncStatus('error');
      setSyncMessage(formatSyncError(err));
    }
  }, []);

  useEffect(() => {
    if (!supabase) {
      setLoading(false);
      return undefined;
    }

    let mounted = true;

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!mounted) return;
      const profile = toProfile(session?.user ?? null);
      setUser(profile);
      setLoading(false);
      if (profile) runInitialSync(profile.id);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      const profile = toProfile(session?.user ?? null);
      setUser(profile);
      if (!profile) {
        hydratedUserRef.current = null;
        clearTimeout(debounceRef.current);
        setSyncStatus('idle');
        setSyncMessage('');
        return;
      }
      if (event === 'SIGNED_IN' && hydratedUserRef.current !== profile.id) {
        runInitialSync(profile.id);
      }
    });

    return () => {
      mounted = false;
      clearTimeout(debounceRef.current);
      subscription.unsubscribe();
    };
  }, [runInitialSync]);

  useEffect(() => {
    if (!user?.id || !supabase) return undefined;
    const userId = user.id;

    return storageService.subscribeUserChanges(() => {
      if (hydratedUserRef.current !== userId) return;
      setSyncStatus('syncing');
      clearTimeout(debounceRef.current);
      debounceRef.current = setTimeout(async () => {
        try {
          await cloudSyncService.pushWorkspace(userId);
          setSyncStatus('synced');
          setSyncMessage('Cambios guardados en la nube.');
        } catch (err) {
          console.warn('Error guardando en Supabase:', err);
          setSyncStatus('error');
          setSyncMessage(formatSyncError(err));
        }
      }, 800);
    });
  }, [user?.id]);

  const syncNow = useCallback(async () => {
    if (!user?.id || !supabase) return;
    clearTimeout(debounceRef.current);
    setSyncStatus('syncing');
    setSyncMessage('Sincronizando...');
    try {
      await cloudSyncService.pushWorkspace(user.id);
      await cloudSyncService.pullOrSeedWorkspace(user.id);
      setSyncStatus('synced');
      setSyncMessage('Sincronización completada.');
    } catch (err) {
      console.warn('Error en sincronización manual:', err);
      setSyncStatus('error');
      setSyncMessage(formatSyncError(err));
    }
  }, [user?.id]);

  const signOut = useCallback(async () => {
    clearTimeout(debounceRef.current);
    if (supabase && user?.id && hydratedUserRef.current === user.id) {
      try {
        await cloudSyncService.pushWorkspace(user.id);
      } catch {
        // Best-effort save before sign-out
      }
      await supabase.auth.signOut();
    }
    setUser(null);
  }, [user?.id]);

  const uploadBackgroundImage = useCallback(
    async (bgId, dataUrl) => {
      if (!user?.id || !supabase) return { url: dataUrl, storagePath: null };
      return cloudSyncService.uploadBackground(user.id, bgId, dataUrl);
    },
    [user?.id],
  );

  const deleteBackgroundImage = useCallback(
    async (storagePath) => {
      if (!user?.id || !supabase || !storagePath) return;
      try {
        await cloudSyncService.removeBackground(storagePath);
      } catch (err) {
        console.warn('No se pudo eliminar imagen de Storage:', err);
      }
    },
    [user?.id],
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isSupabaseConfigured,
        syncStatus,
        syncMessage,
        syncNow,
        signOut,
        uploadBackgroundImage,
        deleteBackgroundImage,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
