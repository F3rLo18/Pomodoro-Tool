import { storageService } from '../../../shared/services/storageService';
import { supabase } from '../../../shared/services/supabaseClient';

const BUCKET = 'user-backgrounds';

const dataUrlToBlob = async (dataUrl) => {
  const res = await fetch(dataUrl);
  return res.blob();
};

export const cloudSyncService = {
  async uploadBackground(userId, bgId, blobOrDataUrl) {
    if (!supabase) throw new Error('Supabase no está configurado.');
    const blob =
      typeof blobOrDataUrl === 'string' ? await dataUrlToBlob(blobOrDataUrl) : blobOrDataUrl;
    const storagePath = `${userId}/${bgId}.jpg`;
    const { error } = await supabase.storage.from(BUCKET).upload(storagePath, blob, {
      contentType: blob.type || 'image/jpeg',
      upsert: true,
    });
    if (error) throw error;
    const { data } = supabase.storage.from(BUCKET).getPublicUrl(storagePath);
    return { url: data.publicUrl, storagePath };
  },

  async removeBackground(storagePath) {
    if (!supabase || !storagePath) return;
    await supabase.storage.from(BUCKET).remove([storagePath]);
  },

  async migrateLocalDataUrlsIfNeeded(userId) {
    const customBackgrounds = storageService.load('customBackgrounds', []);
    if (!Array.isArray(customBackgrounds) || customBackgrounds.length === 0) return;

    const config = storageService.load('config', undefined);
    let activeBgUrl = config?.theme?.background;
    let changed = false;
    const updatedList = [];

    for (const bg of customBackgrounds) {
      if (typeof bg.url === 'string' && bg.url.startsWith('data:image/')) {
        try {
          const uploaded = await this.uploadBackground(userId, bg.id, bg.url);
          if (activeBgUrl === bg.url) activeBgUrl = uploaded.url;
          updatedList.push({ ...bg, url: uploaded.url, storagePath: uploaded.storagePath });
          changed = true;
        } catch {
          updatedList.push(bg);
        }
      } else {
        updatedList.push(bg);
      }
    }

    if (changed) {
      storageService.save('customBackgrounds', updatedList, { source: 'cloud', notifyHooks: true });
      if (config && activeBgUrl !== config.theme?.background) {
        storageService.save(
          'config',
          { ...config, theme: { ...config.theme, background: activeBgUrl } },
          { source: 'cloud', notifyHooks: true },
        );
      }
    }
  },

  buildRowFromLocal(userId) {
    const snap = storageService.getSnapshot();
    return {
      user_id: userId,
      config: snap.config ?? null,
      tasks: snap.tasks ?? [],
      active_task: snap.activeTask ?? null,
      stats: snap.stats ?? null,
      music: snap.music ?? null,
      notes: snap.notes ?? '',
      custom_backgrounds: snap.customBackgrounds ?? [],
    };
  },

  async pushWorkspace(userId) {
    if (!supabase || !userId) return;
    await this.migrateLocalDataUrlsIfNeeded(userId);
    const row = this.buildRowFromLocal(userId);
    const { error } = await supabase
      .from('user_workspaces')
      .upsert(row, { onConflict: 'user_id' });
    if (error) throw error;
  },

  async pullOrSeedWorkspace(userId) {
    if (!supabase || !userId) return;
    const { data, error } = await supabase
      .from('user_workspaces')
      .select('config, tasks, active_task, stats, music, notes, custom_backgrounds')
      .eq('user_id', userId)
      .maybeSingle();

    if (error) throw error;

    if (!data) {
      await this.pushWorkspace(userId);
      return;
    }

    storageService.hydrateFromCloud({
      config: data.config ?? undefined,
      tasks: data.tasks ?? undefined,
      activeTask: data.active_task,
      stats: data.stats ?? undefined,
      music: data.music ?? undefined,
      notes: data.notes ?? undefined,
      customBackgrounds: data.custom_backgrounds ?? undefined,
    });
  },
};
