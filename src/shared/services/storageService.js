const PREFIX = 'pomodoro-tool:';
export const SYNCED_KEYS = [
  'config',
  'tasks',
  'activeTask',
  'stats',
  'music',
  'notes',
  'customBackgrounds',
];

const keyListeners = new Map();
const userChangeListeners = new Set();

const notifyKey = (key, value) => {
  const listeners = keyListeners.get(key);
  if (!listeners) return;
  listeners.forEach((fn) => fn(value));
};

export const storageService = {
  load(key, fallback) {
    try {
      const raw = localStorage.getItem(PREFIX + key);
      return raw === null ? fallback : JSON.parse(raw);
    } catch {
      return fallback;
    }
  },
  save(key, value, { source = 'user', notifyHooks = false } = {}) {
    try {
      if (value === undefined) {
        localStorage.removeItem(PREFIX + key);
      } else {
        localStorage.setItem(PREFIX + key, JSON.stringify(value));
      }
    } catch (error) {
      console.warn('No se pudo guardar', key, error);
      throw error;
    }
    if (notifyHooks) {
      notifyKey(key, value);
    }
    if (source === 'user' && SYNCED_KEYS.includes(key)) {
      userChangeListeners.forEach((fn) => fn(key, value));
    }
  },
  getSnapshot() {
    const snap = {};
    SYNCED_KEYS.forEach((key) => {
      snap[key] = this.load(key, undefined);
    });
    return snap;
  },
  hydrateFromCloud(snapshot) {
    SYNCED_KEYS.forEach((key) => {
      if (snapshot[key] !== undefined && snapshot[key] !== null) {
        this.save(key, snapshot[key], { source: 'cloud', notifyHooks: true });
      }
    });
  },
  subscribeKey(key, callback) {
    if (!keyListeners.has(key)) keyListeners.set(key, new Set());
    keyListeners.get(key).add(callback);
    return () => keyListeners.get(key)?.delete(callback);
  },
  subscribeUserChanges(callback) {
    userChangeListeners.add(callback);
    return () => userChangeListeners.delete(callback);
  },
};
