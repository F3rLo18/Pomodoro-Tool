import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

const MARGIN = 12;
const clamp = (n, min, max) => Math.min(max, Math.max(min, n));

const splitSeconds = (totalSeconds) => {
  const safe = Math.max(1, Math.floor(totalSeconds));
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const seconds = safe % 60;
  return {
    hours: String(hours).padStart(2, '0'),
    minutes: String(minutes).padStart(2, '0'),
    seconds: String(seconds).padStart(2, '0'),
  };
};

export default function StudyDurationPopover({
  open,
  anchorRef,
  initialSeconds,
  title = 'Duración de la sesión de estudio',
  onSave,
  onClose,
}) {
  const [fields, setFields] = useState(() => splitSeconds(initialSeconds));
  const [error, setError] = useState('');
  const [pos, setPos] = useState({ top: MARGIN, left: MARGIN });
  const popoverRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    setFields(splitSeconds(initialSeconds));
    setError('');
  }, [open, initialSeconds]);

  const updatePosition = useCallback(() => {
    const anchor = anchorRef.current;
    const popover = popoverRef.current;
    if (!anchor || !popover) return;
    const rect = anchor.getBoundingClientRect();
    const width = popover.offsetWidth;
    const height = popover.offsetHeight;
    const maxLeft = Math.max(MARGIN, window.innerWidth - width - MARGIN);
    const maxTop = Math.max(MARGIN, window.innerHeight - height - MARGIN);
    const centeredLeft = rect.left + rect.width / 2 - width / 2;
    const spaceBelow = window.innerHeight - rect.bottom - MARGIN;
    const preferredTop = spaceBelow >= height + 10 ? rect.bottom + 10 : rect.top - height - 10;
    setPos({
      left: clamp(centeredLeft, MARGIN, maxLeft),
      top: clamp(preferredTop, MARGIN, maxTop),
    });
  }, [anchorRef]);

  useLayoutEffect(() => {
    if (!open) return undefined;
    updatePosition();
    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', updatePosition, true);
    return () => {
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition, true);
    };
  }, [open, updatePosition]);

  useEffect(() => {
    if (!open) return undefined;
    const onPointerDown = (e) => {
      if (popoverRef.current?.contains(e.target) || anchorRef.current?.contains(e.target)) return;
      onClose();
    };
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('keydown', onKeyDown, true);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown, true);
    };
  }, [open, anchorRef, onClose]);

  const updateField = (key, raw, max) => {
    const digits = raw.replace(/\D/g, '').slice(0, 2);
    if (digits === '') {
      setFields((prev) => ({ ...prev, [key]: '' }));
      setError('');
      return;
    }
    const clamped = Math.min(max, Number(digits));
    setFields((prev) => ({ ...prev, [key]: digits.length === 2 ? String(clamped).padStart(2, '0') : String(clamped) }));
    setError('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const h = clamp(Number(fields.hours) || 0, 0, 23);
    const m = clamp(Number(fields.minutes) || 0, 0, 59);
    const s = clamp(Number(fields.seconds) || 0, 0, 59);
    const total = h * 3600 + m * 60 + s;
    if (total <= 0) {
      setError('Ingresa una duración mayor a 0 segundos.');
      return;
    }
    onSave(total);
    onClose();
  };

  const tabIndex = open ? 0 : -1;

  return createPortal(
    <form
      ref={popoverRef}
      onSubmit={handleSubmit}
      role="dialog"
      aria-hidden={!open}
      aria-label={title}
      className={`glass fixed z-50 w-72 origin-top space-y-3 rounded-2xl p-4 text-sm shadow-2xl transition-all duration-300 ease-out ${
        open
          ? 'pointer-events-auto translate-y-0 scale-100 opacity-100'
          : 'pointer-events-none translate-y-2 scale-95 opacity-0'
      }`}
      style={{ top: pos.top, left: pos.left }}
    >
      <div className="flex items-center justify-between font-semibold">
        <span>{title}</span>
        <button type="button" tabIndex={tabIndex} aria-label="Cerrar" onClick={onClose}>
          <X size={16} />
        </button>
      </div>

      <div className="grid grid-cols-[1fr_auto_1fr_auto_1fr] items-end gap-1.5">
        <label className="flex flex-col gap-1 text-center text-[11px] opacity-80">
          Horas
          <input
            type="text"
            inputMode="numeric"
            maxLength={2}
            tabIndex={tabIndex}
            aria-label="Horas"
            placeholder="00"
            value={fields.hours}
            onChange={(e) => updateField('hours', e.target.value, 23)}
            className="field clock w-full text-center text-base"
          />
        </label>
        <span className="clock pb-2 text-base opacity-60">:</span>
        <label className="flex flex-col gap-1 text-center text-[11px] opacity-80">
          Minutos
          <input
            type="text"
            inputMode="numeric"
            maxLength={2}
            tabIndex={tabIndex}
            aria-label="Minutos"
            placeholder="25"
            value={fields.minutes}
            onChange={(e) => updateField('minutes', e.target.value, 59)}
            className="field clock w-full text-center text-base"
          />
        </label>
        <span className="clock pb-2 text-base opacity-60">:</span>
        <label className="flex flex-col gap-1 text-center text-[11px] opacity-80">
          Segundos
          <input
            type="text"
            inputMode="numeric"
            maxLength={2}
            tabIndex={tabIndex}
            aria-label="Segundos"
            placeholder="00"
            value={fields.seconds}
            onChange={(e) => updateField('seconds', e.target.value, 59)}
            className="field clock w-full text-center text-base"
          />
        </label>
      </div>

      {error && <p role="alert" className="text-xs text-red-300">{error}</p>}

      <div className="flex justify-end gap-2 pt-1">
        <button type="button" tabIndex={tabIndex} className="btn glass !px-3 !py-1.5 text-xs" onClick={onClose}>
          Cancelar
        </button>
        <button type="submit" tabIndex={tabIndex} className="btn btn-accent !px-4 !py-1.5 text-xs">
          Aplicar
        </button>
      </div>
    </form>,
    document.body,
  );
}
