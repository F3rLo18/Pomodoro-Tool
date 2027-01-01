import { useRef, useState } from 'react';
import { Target, Coffee, Pencil, StickyNote } from 'lucide-react';
import { useApp } from '../../../shared/context/AppContext';
import { MODES } from '../data/pomodoroDefaults';
import { BREAK_TIPS } from '../data/breakTips';
import { formatTime } from '../hooks/usePomodoro';
import ActiveTimerAlert from './ActiveTimerAlert';
import StudyDurationPopover from './StudyDurationPopover';

const RADIUS = 126;
const LENGTH = 2 * Math.PI * RADIUS;

export default function Timer({ zen = false, onOpenNotes }) {
  const { config, setConfig, timer, activeTask, completedToday } = useApp();
  const [editingDuration, setEditingDuration] = useState(false);
  const editDurationBtnRef = useRef(null);
  const {
    mode,
    activeMode,
    activeSeconds,
    seconds,
    progress,
    running,
    pendingStartMode,
  } = timer;
  const isViewingInactiveTab = activeMode !== null && activeMode !== mode;
  const hideInZen = zen
    ? 'pointer-events-none scale-95 opacity-0'
    : 'pointer-events-auto scale-100 opacity-100';

  const currentModeSeconds =
    mode === 'focus'
      ? typeof config.pomodoro.focusSeconds === 'number' && config.pomodoro.focusSeconds > 0
        ? config.pomodoro.focusSeconds
        : (config.pomodoro.durations.focus ?? 25) * 60
      : typeof config.pomodoro.breakSeconds === 'number' && config.pomodoro.breakSeconds > 0
        ? config.pomodoro.breakSeconds
        : (config.pomodoro.durations.break ?? config.pomodoro.durations.short ?? 5) * 60;

  const saveDuration = (totalSeconds) => {
    const secondsKey = mode === 'focus' ? 'focusSeconds' : 'breakSeconds';
    setConfig((c) => ({
      ...c,
      pomodoro: {
        ...c.pomodoro,
        [secondsKey]: totalSeconds,
        durations: {
          ...c.pomodoro.durations,
          [mode]: Math.max(1, Math.round(totalSeconds / 60)),
        },
      },
    }));
    if (activeMode === mode) {
      timer.reset();
    }
  };

  const showAddBreakCircle = mode === 'break';

  return (
    <section data-tour="timer" className="flex flex-col items-center gap-3.5">
      <nav
        aria-label="Modos del temporizador"
        aria-hidden={zen}
        className={`glass flex flex-wrap justify-center gap-1 rounded-full !border-[2.5px] p-1 transition-all duration-500 ease-in-out sm:flex-nowrap ${hideInZen}`}
      >
        {Object.entries(MODES).map(([key, { label }]) => {
          const isSelected = mode === key;
          const hasBackgroundTimer = activeMode === key && mode !== key;
          return (
            <button
              key={key}
              type="button"
              tabIndex={zen ? -1 : 0}
              aria-pressed={isSelected}
              onClick={() => {
                setEditingDuration(false);
                timer.select(key);
              }}
              className={`mode-tab flex items-center gap-1.5 ${isSelected ? 'mode-tab-active' : ''}`}
            >
              <span>{label}</span>
              {hasBackgroundTimer && (
                <span className="clock rounded-full bg-white/15 px-1.5 py-0.5 text-[11px] text-accent">
                  {formatTime(activeSeconds)}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="relative flex items-center justify-center">
        <div className="glass relative grid aspect-square w-[min(14.5rem,64vw)] place-items-center rounded-full sm:w-[min(15.5rem,72vw)]">
          <svg viewBox="0 0 272 272" className="absolute inset-0 -rotate-90" aria-hidden="true">
            <circle cx="136" cy="136" r={RADIUS} fill="none" strokeWidth="4" className="stroke-white/10" />
            <circle
              cx="136"
              cy="136"
              r={RADIUS}
              fill="none"
              strokeWidth="4"
              strokeLinecap="round"
              stroke="var(--accent-color)"
              strokeDasharray={LENGTH}
              strokeDashoffset={LENGTH * (1 - progress)}
            />
          </svg>
          <div className="text-center">
            <p className="text-xs text-slate-400 sm:text-sm">{MODES[mode].title}</p>
            <p className={`clock font-semibold ${seconds >= 3600 ? 'text-3xl sm:text-4xl' : 'text-5xl sm:text-6xl'}`} role="timer">
              {formatTime(seconds)}
            </p>
            <p className="text-xs text-slate-400">Ciclo #{completedToday + 1} en curso</p>
          </div>
        </div>

        <button
          type="button"
          tabIndex={showAddBreakCircle ? 0 : -1}
          aria-hidden={!showAddBreakCircle}
          aria-label="Añadir 5 minutos al descanso"
          title="Añadir 5 minutos hasta el máximo configurado"
          onClick={() => timer.addBreakTime(5 * 60000)}
          className={`glass clock absolute left-full top-1/2 ml-1.5 flex h-12 w-12 -translate-y-1/2 flex-col items-center justify-center rounded-full leading-tight transition-all duration-300 ease-out hover:border-accent hover:text-accent active:scale-95 sm:ml-3 sm:h-16 sm:w-16 ${
            showAddBreakCircle
              ? 'pointer-events-auto scale-100 opacity-100'
              : 'pointer-events-none scale-90 opacity-0'
          }`}
        >
          <span className="text-[11px] font-semibold sm:text-xs">+5:00</span>
          <span className="text-[9px] opacity-80 sm:text-[10px]">mins</span>
        </button>
      </div>

      {activeTask && (
        <p
          aria-hidden={zen || mode !== 'focus'}
          className={`glass flex max-w-full items-center gap-2 rounded-full px-4 py-2 text-sm transition-all duration-300 ease-out ${
            zen || mode !== 'focus'
              ? 'pointer-events-none scale-95 opacity-0'
              : 'pointer-events-auto scale-100 opacity-100'
          }`}
        >
          <Target size={15} className="shrink-0 text-accent" />
          <span className="truncate">
            Trabajando en: {activeTask.title} ({activeTask.done}/{activeTask.estimate})
          </span>
        </p>
      )}

      <div aria-hidden={zen} className={`flex flex-wrap items-center justify-center gap-2 transition-all duration-500 ease-in-out ${hideInZen}`}>
        <button
          type="button"
          tabIndex={zen ? -1 : 0}
          className={`btn glass whitespace-nowrap ${isViewingInactiveTab ? 'cursor-not-allowed opacity-50' : ''}`}
          disabled={isViewingInactiveTab}
          onClick={timer.reset}
        >
          Reiniciar
        </button>
        <button type="button" tabIndex={zen ? -1 : 0} className="btn btn-accent whitespace-nowrap px-7" onClick={timer.toggle}>
          {running ? 'Pausar' : 'Iniciar'}
        </button>
        <button type="button" tabIndex={zen ? -1 : 0} className="btn glass whitespace-nowrap" onClick={timer.skip}>
          Saltar ciclo
        </button>
      </div>

      <div className="flex w-full max-w-md flex-col items-center justify-start gap-2.5 lg:min-h-[5.25rem] lg:gap-2">
        {mode === 'break' && (
          <p
            aria-hidden={zen}
            className={`flex items-center justify-center gap-2 text-center text-sm font-medium tracking-wide drop-shadow-[0_1px_6px_rgba(0,0,0,0.8)] transition-opacity duration-300 ${
              !zen ? 'opacity-100' : 'pointer-events-none opacity-0'
            }`}
          >
            <Coffee size={15} className="shrink-0 text-accent" />
            <span>{BREAK_TIPS[completedToday % BREAK_TIPS.length]}</span>
          </p>
        )}

        <div className="flex flex-wrap items-center justify-center gap-2.5">
          <button
            ref={editDurationBtnRef}
            type="button"
            tabIndex={zen ? -1 : 0}
            aria-hidden={zen}
            aria-expanded={editingDuration}
            onClick={() => setEditingDuration((o) => !o)}
            className={`btn glass inline-flex items-center gap-1.5 !px-3.5 !py-1.5 text-xs transition-all duration-300 lg:!border-0 lg:!bg-transparent lg:!px-3 lg:!py-1 lg:backdrop-blur-none ${
              zen
                ? 'pointer-events-none scale-95 opacity-0'
                : 'pointer-events-auto scale-100 opacity-95 hover:text-accent lg:opacity-70 lg:hover:opacity-100'
            }`}
          >
            <Pencil size={13} />
            <span>Editar duración</span>
          </button>

          {onOpenNotes && (
            <button
              type="button"
              data-tour="notes"
              tabIndex={zen ? -1 : 0}
              aria-hidden={zen}
              onClick={onOpenNotes}
              className={`btn glass inline-flex items-center gap-1.5 !px-3.5 !py-1.5 text-xs transition-all duration-300 lg:hidden ${
                zen
                  ? 'pointer-events-none scale-95 opacity-0'
                  : 'pointer-events-auto scale-100 opacity-95 hover:text-accent'
              }`}
            >
              <StickyNote size={13} />
              <span>Notas rápidas</span>
            </button>
          )}
        </div>
      </div>

      <StudyDurationPopover
        open={editingDuration && !zen}
        anchorRef={editDurationBtnRef}
        initialSeconds={currentModeSeconds}
        title={mode === 'focus' ? 'Duración de la sesión de estudio' : 'Duración del descanso'}
        onSave={saveDuration}
        onClose={() => setEditingDuration(false)}
      />

      <ActiveTimerAlert
        activeMode={activeMode}
        activeSeconds={activeSeconds}
        pendingMode={pendingStartMode}
        onConfirm={timer.confirmPendingStart}
        onCancel={timer.cancelPendingStart}
      />
    </section>
  );
}
