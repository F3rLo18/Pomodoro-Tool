import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { StickyNote, X } from 'lucide-react';
import { useLocalStorage } from '../../../shared/hooks/useLocalStorage';

export default function BrainDumpModal({
  hidden = false,
  variant = 'desktop',
  open: controlledOpen,
  onClose,
}) {
  const [internalOpen, setInternalOpen] = useState(false);
  const [notes, setNotes] = useLocalStorage('notes', '');
  const textareaRef = useRef(null);

  const isMobile = variant === 'mobile';
  const open = isMobile ? Boolean(controlledOpen) : internalOpen;
  const close = isMobile ? () => onClose?.() : () => setInternalOpen(false);

  useEffect(() => {
    if (open && !hidden) textareaRef.current?.focus();
  }, [open, hidden]);

  const tabIndex = open && !hidden ? 0 : -1;

  if (isMobile) {
    const visible = open && !hidden;
    return createPortal(
      <div
        aria-hidden={!visible}
        className={`fixed inset-0 z-40 grid place-items-center bg-black/45 p-4 backdrop-blur-[1px] transition-opacity duration-300 ease-out lg:hidden ${
          visible ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
        }`}
      >
        <div
          role="dialog"
          aria-modal={visible}
          aria-label="Notas rápidas"
          className={`glass w-full max-w-md overflow-hidden rounded-2xl p-4 shadow-2xl transition-all duration-300 ease-out ${
            visible ? 'translate-y-0 scale-100 opacity-100' : 'translate-y-2 scale-95 opacity-0'
          }`}
        >
          <div className="mb-3 flex items-center justify-between text-sm font-semibold">
            <span>Notas rápidas</span>
            <button type="button" tabIndex={tabIndex} aria-label="Cerrar notas" onClick={close}>
              <X size={17} />
            </button>
          </div>
          <textarea
            ref={textareaRef}
            rows="6"
            tabIndex={tabIndex}
            className="field custom-scroll w-full resize-y text-sm"
            aria-label="Notas rápidas"
            placeholder="Vacía aquí pensamientos o pendientes rápidos..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </div>
      </div>,
      document.body,
    );
  }

  return (
    <div
      data-tour="notes"
      aria-hidden={hidden}
      className={`relative transition-all duration-500 ease-in-out ${
        hidden
          ? 'pointer-events-none -translate-x-10 opacity-0'
          : 'pointer-events-auto translate-x-0 opacity-100'
      }`}
    >
      <button
        type="button"
        tabIndex={open || hidden ? -1 : 0}
        aria-expanded={open}
        aria-label="Notas rápidas"
        onClick={() => setInternalOpen(true)}
        className={`btn glass flex items-center gap-2 transition-all duration-300 ease-out ${
          open ? 'pointer-events-none scale-95 opacity-0' : 'pointer-events-auto scale-100 opacity-100'
        }`}
      >
        <StickyNote size={15} />
        <span>Notas rápidas</span>
      </button>

      <div
        aria-hidden={!open}
        className={`glass absolute left-0 top-1/2 z-30 w-64 -translate-y-1/2 origin-left overflow-hidden rounded-2xl p-3 shadow-2xl transition-all duration-300 ease-out ${
          open
            ? 'pointer-events-auto translate-x-0 scale-100 opacity-100'
            : 'pointer-events-none -translate-x-2 scale-95 opacity-0'
        }`}
      >
        <div className="mb-2 flex items-center justify-between text-sm font-semibold">
          <span>Notas rápidas</span>
          <button type="button" tabIndex={tabIndex} aria-label="Cerrar notas" onClick={close}>
            <X size={16} />
          </button>
        </div>
        <textarea
          ref={textareaRef}
          rows="6"
          tabIndex={tabIndex}
          className="field custom-scroll w-full resize-y"
          aria-label="Notas rápidas"
          placeholder="Vacía aquí pensamientos o pendientes rápidos..."
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />
      </div>
    </div>
  );
}
