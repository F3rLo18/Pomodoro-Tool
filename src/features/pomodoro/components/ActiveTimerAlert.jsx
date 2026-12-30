import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { AlertTriangle } from 'lucide-react';
import { MODES } from '../data/pomodoroDefaults';
import { formatTime } from '../hooks/usePomodoro';

export default function ActiveTimerAlert({ activeMode, activeSeconds, pendingMode, onConfirm, onCancel }) {
  useEffect(() => {
    if (!pendingMode) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onCancel();
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [pendingMode, onCancel]);

  if (!pendingMode || !activeMode) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4 backdrop-blur-sm"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="active-timer-alert-title"
      aria-describedby="active-timer-alert-desc"
      onClick={onCancel}
    >
      <div
        className="glass w-full max-w-md rounded-2xl p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-3 flex items-center gap-3">
          <span className="rounded-full bg-white/10 p-2.5 text-accent">
            <AlertTriangle size={20} />
          </span>
          <h2 id="active-timer-alert-title" className="text-base font-semibold">
            Temporizador activo en curso
          </h2>
        </div>

        <p id="active-timer-alert-desc" className="mb-6 text-sm leading-relaxed text-slate-300">
          Ya tienes un contador activo en <strong className="text-white">{MODES[activeMode].label}</strong> (
          <span className="clock text-accent">{formatTime(activeSeconds)}</span>). Si inicias{' '}
          <strong className="text-white">{MODES[pendingMode].label}</strong>, el contador activo se reiniciará.
          ¿Deseas continuar?
        </p>

        <div className="flex justify-end gap-2">
          <button type="button" className="btn glass" onClick={onCancel}>
            Cancelar
          </button>
          <button type="button" className="btn btn-accent" onClick={onConfirm}>
            Reiniciar e iniciar
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
