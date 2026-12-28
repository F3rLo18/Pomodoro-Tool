import { Target, Coffee } from 'lucide-react';
import { useApp } from '../../../shared/context/AppContext';
import { MODES } from '../data/pomodoroDefaults';
import { BREAK_TIPS } from '../data/breakTips';
import { formatTime } from '../hooks/usePomodoro';
import ActiveTimerAlert from './ActiveTimerAlert';

const RADIUS = 126;
const LENGTH = 2 * Math.PI * RADIUS;

export default function Timer() {
  const { timer, activeTask, completedToday } = useApp();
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

  return (
    <section className="flex flex-col items-center gap-5">
      <nav className="glass flex flex-wrap justify-center gap-1 rounded-full p-1">
        {Object.entries(MODES).map(([key, { label }]) => {
          const isSelected = mode === key;
          const hasBackgroundTimer = activeMode === key && mode !== key;
          return (
            <button
              key={key}
              type="button"
              aria-pressed={isSelected}
              onClick={() => timer.select(key)}
              className={`btn flex items-center gap-1.5 ${isSelected ? 'btn-accent' : ''}`}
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

      <div className="glass relative grid aspect-square w-[min(17rem,80vw)] place-items-center rounded-full">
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
          <p className="text-sm text-slate-400">{MODES[mode].title}</p>
          <p className="clock text-6xl font-semibold" role="timer">{formatTime(seconds)}</p>
          <p className="text-xs text-slate-400">Ciclo #{completedToday + 1} en curso</p>
        </div>
      </div>

      {activeTask && (
        <p className="glass flex max-w-full items-center gap-2 rounded-full px-4 py-2 text-sm">
          <Target size={15} className="shrink-0 text-accent" />
          <span className="truncate">
            Trabajando en: {activeTask.title} ({activeTask.done}/{activeTask.estimate})
          </span>
        </p>
      )}

      <div className="flex gap-2">
        <button
          type="button"
          className={`btn glass ${isViewingInactiveTab ? 'cursor-not-allowed opacity-50' : ''}`}
          disabled={isViewingInactiveTab}
          onClick={timer.reset}
        >
          Reiniciar
        </button>
        <button type="button" className="btn btn-accent px-7" onClick={timer.toggle}>
          {running ? 'Pausar' : 'Iniciar'}
        </button>
        <button type="button" className="btn glass" onClick={timer.skip}>
          Saltar ciclo
        </button>
      </div>

      {mode !== 'focus' && (
        <p className="glass flex items-center gap-2 rounded-xl px-4 py-2 text-sm">
          <Coffee size={15} className="text-accent" />
          {BREAK_TIPS[completedToday % BREAK_TIPS.length]}
        </p>
      )}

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
