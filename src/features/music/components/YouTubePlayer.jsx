import { useCallback, useEffect, useRef, useState } from 'react';
import { ListMusic, Pause, Play, SkipBack, SkipForward, Trash2, Volume2, X } from 'lucide-react';
import { useApp } from '../../../shared/context/AppContext';
import { useEscape } from '../../../shared/hooks/useEscape';
import { useLocalStorage } from '../../../shared/hooks/useLocalStorage';
import { STATIONS } from '../data/stations';
import { useYouTubePlayer } from '../hooks/useYouTubePlayer';
import { parseYouTubeId } from '../utils/parseYouTubeId';

export default function YouTubePlayer() {
  const { timer } = useApp();
  const [music, setMusic] = useLocalStorage('music', {
    saved: [],
    hiddenDefaults: [],
    currentId: 'lofi',
    volume: 60,
    pauseOnBreaks: true,
  });
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ url: '', name: '', error: '' });
  const scrollRef = useRef(null);
  const menuRef = useRef(null);
  const toggleBtnRef = useRef(null);

  const hiddenDefaults = music.hiddenDefaults ?? [];
  const visibleDefaults = STATIONS.filter((s) => !hiddenDefaults.includes(s.id));
  const all = [...visibleDefaults, ...music.saved];
  const current = all.find((s) => s.id === music.currentId) ?? all[0] ?? null;
  const player = useYouTubePlayer(current?.videoId ?? null, music.volume);
  const resumeAfterBreak = useRef(false);
  const onBreak = timer.isActiveRunning && timer.activeMode !== 'focus';
  const patch = (changes) => setMusic((m) => ({ ...m, ...changes }));

  useEscape(useCallback(() => setOpen(false), []), open);

  useEffect(() => {
    if (!open) return undefined;
    const onPointerDown = (e) => {
      if (menuRef.current?.contains(e.target) || toggleBtnRef.current?.contains(e.target)) return;
      setOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [open]);

  useEffect(() => {
    if (onBreak && music.pauseOnBreaks && player.playing) {
      resumeAfterBreak.current = true;
      player.pause();
    } else if (!onBreak && resumeAfterBreak.current) {
      resumeAfterBreak.current = false;
      player.play();
    }
  }, [onBreak]);

  const choose = (id) => {
    patch({ currentId: id });
    player.play();
  };

  const step = (dir) => {
    if (all.length === 0) return;
    choose(all[(all.indexOf(current) + dir + all.length) % all.length].id);
  };

  const removeStation = (station) => {
    const isDefault = STATIONS.some((d) => d.id === station.id);
    const nextHidden = isDefault ? [...new Set([...hiddenDefaults, station.id])] : hiddenDefaults;
    const nextSaved = isDefault ? music.saved : music.saved.filter((x) => x.id !== station.id);
    const remaining = [...STATIONS.filter((d) => !nextHidden.includes(d.id)), ...nextSaved];
    const nextCurrentId = station.id === current?.id ? (remaining[0]?.id ?? null) : music.currentId;
    if (remaining.length === 0) player.pause();
    patch({ hiddenDefaults: nextHidden, saved: nextSaved, currentId: nextCurrentId });
  };

  const importRecommended = () => {
    patch({
      hiddenDefaults: [],
      currentId: current?.id ?? STATIONS[0]?.id ?? null,
    });
    scrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const add = (e) => {
    e.preventDefault();
    const videoId = parseYouTubeId(form.url);
    if (!videoId) return setForm({ ...form, error: 'Enlace no válido. Usa youtube.com/watch?v=… o youtu.be/…' });
    const station = { id: crypto.randomUUID(), videoId, name: form.name.trim() || `Mi video ${music.saved.length + 1}` };
    patch({
      saved: [...music.saved, station],
      currentId: current?.id ?? station.id,
    });
    setForm({ url: '', name: '', error: '' });
  };

  return (
    <div className="relative w-full lg:max-w-sm">
      <div ref={player.containerRef} className="pointer-events-none fixed -left-[999px] top-0" aria-hidden="true" />

      <div
        ref={menuRef}
        aria-hidden={!open}
        className={`glass absolute inset-x-0 bottom-full z-30 mb-2 w-full origin-bottom overflow-hidden rounded-2xl text-sm shadow-2xl transition-all duration-300 ease-out lg:left-0 lg:right-auto lg:max-w-sm lg:origin-bottom-left ${
          open
            ? 'pointer-events-auto translate-y-0 scale-100 opacity-100'
            : 'pointer-events-none translate-y-2 scale-95 opacity-0'
        }`}
      >
        <div ref={scrollRef} className="custom-scroll max-h-[58dvh] overflow-y-auto p-3.5 pr-2 lg:max-h-[52vh]">
          <div className="mb-2 flex justify-between font-semibold">
            Playlist
            <button aria-label="Cerrar" tabIndex={open ? 0 : -1} onClick={() => setOpen(false)}><X size={16} /></button>
          </div>
          {all.length === 0 ? (
            <p className="py-3 text-center text-xs opacity-70">
              No hay estaciones en tu playlist. Agrega un enlace o importa las recomendadas.
            </p>
          ) : (
            all.map((s) => (
              <div
                key={s.id}
                className={`mb-1.5 flex items-center gap-2 rounded-lg border p-2 ${
                  s.id === current?.id ? 'border-accent' : 'border-[var(--primary-border)]'
                }`}
              >
                <button className="flex-1 truncate text-left" tabIndex={open ? 0 : -1} onClick={() => choose(s.id)}>
                  {s.name}
                </button>
                <button
                  type="button"
                  aria-label={`Eliminar ${s.name}`}
                  tabIndex={open ? 0 : -1}
                  onClick={() => removeStation(s)}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))
          )}
          <hr className="my-3 border-t border-[var(--primary-border)]" />
          <form onSubmit={add} className="space-y-2">
            <label htmlFor="yt-url-input" className="block text-xs font-medium opacity-85">
              Agregar música con un enlace de YouTube
            </label>
            <input
              id="yt-url-input"
              className="field w-full"
              tabIndex={open ? 0 : -1}
              placeholder="https://youtube.com/watch?v=..."
              aria-label="Enlace de YouTube"
              value={form.url}
              onChange={(e) => setForm({ ...form, url: e.target.value, error: '' })}
            />
            <input
              className="field w-full"
              tabIndex={open ? 0 : -1}
              placeholder="Nombre"
              aria-label="Nombre"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
            <button className="btn btn-accent w-full" tabIndex={open ? 0 : -1}>Agregar a mi lista</button>
            {form.error && <p role="alert" className="text-xs text-red-300">{form.error}</p>}
          </form>
          <label className="mt-3 flex items-center justify-between gap-2 text-xs">
            Pausar música automáticamente en descansos
            <input
              type="checkbox"
              tabIndex={open ? 0 : -1}
              className="accent-[var(--accent-color)]"
              checked={music.pauseOnBreaks}
              onChange={(e) => patch({ pauseOnBreaks: e.target.checked })}
            />
          </label>
          <div className="mt-3 text-center">
            <button
              type="button"
              tabIndex={open ? 0 : -1}
              onClick={importRecommended}
              className="text-xs opacity-75 transition-colors duration-200 hover:text-accent hover:underline hover:opacity-100 underline-offset-4"
            >
              Importar estaciones recomendadas
            </button>
          </div>
        </div>
      </div>

      <div
        data-tour="music"
        className="glass grid grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-2 rounded-2xl px-3.5 py-2.5 text-sm lg:grid-cols-[minmax(0,1fr)_auto] lg:gap-x-3 lg:gap-y-2.5 lg:px-4 lg:py-3"
      >
        <div className="min-w-0 leading-tight lg:col-start-1 lg:row-start-1">
          <p className="truncate text-xs font-medium sm:text-sm">{current ? current.name : 'Sin estación'}</p>
          <p className="truncate text-[11px] text-slate-400 lg:text-xs" aria-live="polite">
            {player.error || (current ? 'YouTube Ambiental' : 'Agrega o importa música')}
          </p>
        </div>

        <div className="flex items-center gap-1.5 lg:col-start-1 lg:row-start-2 lg:gap-2.5">
          <button aria-label="Anterior" disabled={all.length === 0} onClick={() => step(-1)}>
            <SkipBack size={16} />
          </button>
          <button
            className="btn btn-accent flex h-9 w-9 items-center justify-center !p-0 lg:h-auto lg:w-auto lg:!p-2"
            aria-label={player.playing ? 'Pausar música' : 'Reproducir música'}
            disabled={!player.ready || !current}
            onClick={player.playing ? player.pause : player.play}
          >
            {player.playing ? <Pause size={16} /> : <Play size={16} />}
          </button>
          <button aria-label="Siguiente" disabled={all.length === 0} onClick={() => step(1)}>
            <SkipForward size={16} />
          </button>
        </div>

        <div className="hidden items-center justify-end gap-2 lg:col-start-2 lg:row-start-2 lg:flex">
          <Volume2 size={15} />
          <input
            type="range"
            min="0"
            max="100"
            aria-label="Volumen"
            className="w-24 accent-[var(--accent-color)]"
            value={music.volume}
            onChange={(e) => patch({ volume: Number(e.target.value) })}
          />
        </div>

        <button
          ref={toggleBtnRef}
          className={`btn flex shrink-0 items-center justify-self-end gap-1.5 !px-3 !py-1.5 text-xs transition-all duration-300 ease-out lg:col-start-2 lg:row-start-1 ${
            open ? 'btn-accent' : ''
          }`}
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          <ListMusic size={14} />Mi música
        </button>
      </div>
    </div>
  );
}
