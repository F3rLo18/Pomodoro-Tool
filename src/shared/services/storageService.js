// Única capa que conoce el almacenamiento: para migrar a una API se reemplaza este archivo.
const PREFIX = 'pomodoro-tool:';

export const storageService = {
  load(key, fallback) {
    try {
      const raw = localStorage.getItem(PREFIX + key);
      return raw === null ? fallback : JSON.parse(raw);
    } catch {
      return fallback;
    }
  },
  save(key, value) {
    try {
      localStorage.setItem(PREFIX + key, JSON.stringify(value));
    } catch (error) {
      console.warn('No se pudo guardar', key, error);
    }
  },
};
