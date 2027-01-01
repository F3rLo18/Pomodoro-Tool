import { useEffect, useRef, useState } from 'react';
import { Trash2, Upload, X } from 'lucide-react';
import { useApp } from '../../../shared/context/AppContext';
import { useAuth } from '../../../shared/context/AuthContext';
import { useEscape } from '../../../shared/hooks/useEscape';
import { useLocalStorage } from '../../../shared/hooks/useLocalStorage';
import { ACCENTS, BACKGROUNDS, PRIMARY_COLORS, SLIDERS } from '../data/appearanceOptions';
import { DEFAULT_THEME_CONFIG } from '../data/themeDefaults';
import ColorPickerPopover from './ColorPickerPopover';

const POMODORO_PRESETS = [
  { focus: 35, break: 5, label: '35/5' },
  { focus: 50, break: 10, label: '50/10' },
  { focus: 25, break: 5, label: '25/5' },
];

const TOGGLES = [
  ['autoStartBreaks', 'Iniciar descanso automáticamente'],
  ['autoStartFocus', 'Iniciar estudio automáticamente'],
  ['sound', 'Sonido al terminar'],
  ['showInTitle', 'Mostrar tiempo en la pestaña'],
];

const compressImageFile = (file) =>
  new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      try {
        const maxW = 1600;
        const maxH = 900;
        const scale = Math.min(1, maxW / img.width, maxH / img.height);
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.78));
      } catch (err) {
        reject(err);
      } finally {
        URL.revokeObjectURL(objectUrl);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('invalid-image'));
    };
    img.src = objectUrl;
  });

export default function CustomizationDrawer({ open, onClose }) {
  const { config, setConfig } = useApp();
  const { user, uploadBackgroundImage, deleteBackgroundImage } = useAuth();
  const { theme, pomodoro } = config;
  const primaryColor = theme.primary ?? DEFAULT_THEME_CONFIG.primary;
  const [customBackgrounds, setCustomBackgrounds] = useLocalStorage('customBackgrounds', []);
  const [tab, setTab] = useState('theme');
  const [urlError, setUrlError] = useState('');
  const [uploadingBg, setUploadingBg] = useState(false);
  const drawerRef = useRef(null);
  const fileInputRef = useRef(null);
  useEscape(onClose, open);

  useEffect(() => {
    if (!open) return undefined;
    const onPointerDown = (e) => {
      if (
        drawerRef.current?.contains(e.target) ||
        e.target.closest?.('[data-color-picker-popover]')
      ) {
        return;
      }
      onClose();
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [open, onClose]);

  const patch = (section, changes) => setConfig((c) => ({ ...c, [section]: { ...c[section], ...changes } }));
  const getDuration = (mode) => pomodoro.durations[mode] ?? (mode === 'break' ? pomodoro.durations.short ?? 5 : 25);
  const setDuration = (mode, value) => {
    const minutes = Math.min(180, Math.max(1, Math.round(Number(value)) || getDuration(mode)));
    patch('pomodoro', {
      [mode === 'focus' ? 'focusSeconds' : 'breakSeconds']: minutes * 60,
      durations: { ...pomodoro.durations, [mode]: minutes },
    });
  };

  const applyPreset = ({ focus, break: breakMin }) => {
    patch('pomodoro', {
      focusSeconds: focus * 60,
      breakSeconds: breakMin * 60,
      durations: { ...pomodoro.durations, focus, break: breakMin },
    });
  };

  const applyUrl = (value) => {
    if (!value) return;
    const fail = () => setUrlError('No se pudo cargar una imagen desde esa URL.');
    if (!/^https?:\/\/[^"\\\s]+$/.test(value)) return fail();
    const img = new Image();
    img.onload = () => {
      setUrlError('');
      setCustomBackgrounds((list) =>
        list.some((bg) => bg.url === value)
          ? list
          : [...list, { id: crypto.randomUUID(), name: `URL ${list.length + 1}`, url: value }],
      );
      patch('theme', { background: value });
    };
    img.onerror = fail;
    img.src = value;
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setUrlError('Selecciona un archivo de imagen válido (JPG, PNG, WebP).');
      return;
    }
    setUploadingBg(true);
    try {
      const dataUrl = await compressImageFile(file);
      const cleanName = file.name.replace(/\.[^.]+$/, '').trim() || `Mi fondo ${customBackgrounds.length + 1}`;
      const bgId = crypto.randomUUID();
      let finalUrl = dataUrl;
      let storagePath = null;

      if (user) {
        try {
          const uploaded = await uploadBackgroundImage(bgId, dataUrl);
          finalUrl = uploaded.url;
          storagePath = uploaded.storagePath;
        } catch {
          // Si el bucket aún no se ha creado, guarda temporalmente en local y se migrará al sincronizar
        }
      }

      const newBg = { id: bgId, name: cleanName, url: finalUrl, ...(storagePath ? { storagePath } : {}) };
      const nextList = [...customBackgrounds, newBg];
      try {
        localStorage.setItem('pomodoro-tool:customBackgrounds', JSON.stringify(nextList));
      } catch {
        setUrlError('Espacio de almacenamiento lleno. Elimina algún fondo guardado para subir otro.');
        return;
      }
      setUrlError('');
      setCustomBackgrounds(nextList);
      patch('theme', { background: finalUrl });
    } catch {
      setUrlError('No se pudo procesar la imagen seleccionada.');
    } finally {
      setUploadingBg(false);
    }
  };

  const removeCustomBackground = (bg) => {
    if (bg.storagePath) {
      deleteBackgroundImage(bg.storagePath);
    }
    setCustomBackgrounds((list) => list.filter((item) => item.id !== bg.id));
    if (theme.background === bg.url) {
      patch('theme', { background: BACKGROUNDS[0].url });
    }
  };

  const tabIndex = open ? 0 : -1;

  return (
    <aside
      ref={drawerRef}
      aria-hidden={!open}
      aria-label="Personalizar espacio"
      className={`glass fixed inset-x-0 bottom-0 z-40 flex max-h-[82dvh] w-full flex-col overflow-hidden rounded-t-3xl pb-[env(safe-area-inset-bottom)] text-sm shadow-2xl transition-all duration-300 ease-out md:inset-y-0 md:left-auto md:right-0 md:max-h-none md:max-w-xs md:rounded-l-2xl md:rounded-tr-none md:pb-0 ${
        open
          ? 'pointer-events-auto translate-y-0 opacity-100 md:translate-x-0'
          : 'pointer-events-none translate-y-full opacity-0 md:translate-y-0 md:translate-x-full'
      }`}
    >
      <div className="custom-scroll flex-1 space-y-4 overflow-y-auto p-4 pr-2.5">
        <div className="mx-auto mb-1 h-1 w-10 rounded-full bg-white/25 md:hidden" aria-hidden="true" />
        <div className="flex items-center justify-between text-base font-semibold">
          Personalizar espacio
          <button type="button" tabIndex={tabIndex} aria-label="Cerrar" onClick={onClose}>
            <X size={18} />
          </button>
        </div>
        <div className="flex gap-1">
          {[['theme', 'Apariencia'], ['timer', 'Temporizador']].map(([key, label]) => (
            <button
              key={key}
              type="button"
              tabIndex={tabIndex}
              className={`btn flex-1 ${tab === key ? 'bg-white/10' : ''}`}
              onClick={() => setTab(key)}
            >
              {label}
            </button>
          ))}
        </div>

        {tab === 'theme' ? (
          <>
            <p>Fondo del espacio</p>
            <div className="grid grid-cols-2 gap-2">
              {BACKGROUNDS.map(({ name, url }) => (
                <button
                  key={name}
                  type="button"
                  tabIndex={tabIndex}
                  aria-label={`Fondo ${name}`}
                  onClick={() => {
                    setUrlError('');
                    patch('theme', { background: url });
                  }}
                  className={`group relative h-16 overflow-hidden rounded-lg border-2 bg-slate-800 text-white transition ${
                    theme.background === url ? 'border-accent ring-1 ring-accent/60' : 'border-[var(--primary-border)]'
                  }`}
                >
                  <img
                    src={url}
                    alt={`Fondo ${name}`}
                    loading="lazy"
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <span className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
                  <span className="relative z-10 flex h-full items-end justify-center pb-1.5 text-xs font-medium capitalize drop-shadow">
                    {name}
                  </span>
                </button>
              ))}

              {customBackgrounds.map((bg) => (
                <div
                  key={bg.id}
                  className={`group relative h-16 overflow-hidden rounded-lg border-2 bg-slate-800 transition ${
                    theme.background === bg.url ? 'border-accent ring-1 ring-accent/60' : 'border-[var(--primary-border)]'
                  }`}
                >
                  <button
                    type="button"
                    tabIndex={tabIndex}
                    aria-label={`Fondo personalizado ${bg.name}`}
                    onClick={() => {
                      setUrlError('');
                      patch('theme', { background: bg.url });
                    }}
                    className="relative h-full w-full text-white"
                  >
                    <img
                      src={bg.url}
                      alt={`Fondo personalizado ${bg.name}`}
                      loading="lazy"
                      className="absolute inset-0 h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    <span className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
                    <span className="relative z-10 flex h-full items-end justify-center px-2 pb-1.5 text-xs font-medium drop-shadow">
                      <span className="truncate">{bg.name}</span>
                    </span>
                  </button>
                  <button
                    type="button"
                    tabIndex={tabIndex}
                    aria-label={`Eliminar fondo ${bg.name}`}
                    onClick={() => removeCustomBackground(bg)}
                    className="absolute right-1 top-1 z-20 rounded-full bg-black/65 p-1 text-white/90 transition hover:bg-black/90 hover:text-red-300"
                  >
                    <Trash2 size={11} />
                  </button>
                </div>
              ))}
            </div>

            <hr className="my-3 border-t border-[var(--primary-border)]" />

            <div className="space-y-2">
              <label htmlFor="custom-bg-url" className="block text-xs font-medium opacity-85">
                Fondo personalizado por URL
              </label>
              <input
                id="custom-bg-url"
                tabIndex={tabIndex}
                className="field w-full"
                placeholder="https://... (presiona Enter)"
                aria-label="URL de fondo personalizada"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    applyUrl(e.target.value.trim());
                    e.target.value = '';
                  }
                }}
              />
              <div className="flex items-center gap-2 py-0.5 text-xs opacity-65" aria-hidden="true">
                <span className="h-px flex-1 bg-[var(--primary-border)]" />
                <span>ó</span>
                <span className="h-px flex-1 bg-[var(--primary-border)]" />
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                tabIndex={-1}
                className="hidden"
                onChange={handleFileUpload}
              />
              <button
                type="button"
                tabIndex={tabIndex}
                disabled={uploadingBg}
                onClick={() => fileInputRef.current?.click()}
                className="btn glass flex w-full items-center justify-center gap-2 text-xs disabled:opacity-60"
              >
                <Upload size={14} />
                {uploadingBg ? 'Subiendo imagen...' : 'Subir imagen desde tu equipo'}
              </button>
              {urlError && <p role="alert" className="text-xs text-red-300">{urlError}</p>}
            </div>

            <hr className="my-3 border-t border-[var(--primary-border)]" />

            <p>Color principal</p>
            <div className="flex flex-wrap items-center gap-2">
              {PRIMARY_COLORS.map((color) => (
                <button
                  key={color}
                  type="button"
                  tabIndex={tabIndex}
                  aria-label={`Color principal ${color}`}
                  style={{ background: color }}
                  className={`h-8 w-8 rounded-full border border-white/20 md:h-6 md:w-6 ${
                    primaryColor === color ? 'ring-2 ring-white' : ''
                  }`}
                  onClick={() => patch('theme', { primary: color })}
                />
              ))}
              <ColorPickerPopover
                label="Elegir color principal personalizado"
                value={primaryColor}
                onChange={(color) => patch('theme', { primary: color })}
              />
            </div>

            <p>Color de acento</p>
            <div className="flex flex-wrap items-center gap-2">
              {ACCENTS.map((color) => (
                <button
                  key={color}
                  type="button"
                  tabIndex={tabIndex}
                  aria-label={`Acento ${color}`}
                  style={{ background: color }}
                  className={`h-8 w-8 rounded-full md:h-6 md:w-6 ${theme.accent === color ? 'ring-2 ring-white' : ''}`}
                  onClick={() => patch('theme', { accent: color })}
                />
              ))}
              <ColorPickerPopover
                label="Elegir color de acento personalizado"
                value={theme.accent}
                onChange={(color) => patch('theme', { accent: color })}
              />
            </div>

            {SLIDERS.map(({ key, label, show, ...range }) => (
              <label key={key} className="block">
                <span className="flex justify-between">
                  {label}
                  <span className="clock text-xs">{show(theme[key])}</span>
                </span>
                <input
                  type="range"
                  tabIndex={tabIndex}
                  {...range}
                  className="w-full accent-[var(--accent-color)]"
                  value={theme[key]}
                  onChange={(e) => patch('theme', { [key]: Number(e.target.value) })}
                />
              </label>
            ))}
          </>
        ) : (
          <>
            <div className="space-y-2">
              <p className="text-xs font-medium opacity-85">Pomodoros recomendados (Estudio / Descanso)</p>
              <div className="flex gap-2">
                {POMODORO_PRESETS.map((preset) => {
                  const isActive =
                    getDuration('focus') === preset.focus && getDuration('break') === preset.break;
                  return (
                    <button
                      key={preset.label}
                      type="button"
                      tabIndex={tabIndex}
                      className={`btn clock flex-1 !px-2 text-xs ${isActive ? 'btn-accent' : 'bg-white/10'}`}
                      onClick={() => applyPreset(preset)}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <hr className="my-3 border-t border-[var(--primary-border)]" />

            <div className="space-y-2">
              <p className="text-xs font-medium opacity-85">Duración personalizada (minutos)</p>
              <div className="grid grid-cols-2 gap-2">
                {[['focus', 'Estudio'], ['break', 'Descanso']].map(([mode, label]) => (
                  <label key={mode} className="flex flex-col gap-1 text-xs opacity-85">
                    {label}
                    <input
                      key={getDuration(mode)}
                      type="number"
                      min="1"
                      max="180"
                      tabIndex={tabIndex}
                      className="field clock w-full"
                      defaultValue={getDuration(mode)}
                      onBlur={(e) => setDuration(mode, e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && e.target.blur()}
                    />
                  </label>
                ))}
              </div>
            </div>

            <hr className="my-3 border-t border-[var(--primary-border)]" />

            <div className="space-y-2.5">
              <p className="text-xs font-medium opacity-85">Controles de Pomodoro</p>
              {TOGGLES.map(([key, label]) => (
                <label key={key} className="flex items-center justify-between gap-2 text-xs">
                  <span>{label}</span>
                  <input
                    type="checkbox"
                    tabIndex={tabIndex}
                    className="accent-[var(--accent-color)]"
                    checked={pomodoro[key]}
                    onChange={(e) => patch('pomodoro', { [key]: e.target.checked })}
                  />
                </label>
              ))}
            </div>
          </>
        )}
      </div>
    </aside>
  );
}
