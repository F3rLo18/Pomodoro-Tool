import { useEffect, useRef, useState } from 'react';
import { StickyNote, X } from 'lucide-react';
import { useLocalStorage } from '../../../shared/hooks/useLocalStorage';

export default function BrainDumpModal({ hidden = false }) {
  const [open, setOpen] = useState(false);
  const [notes, setNotes] = useLocalStorage('notes', '');
  const textareaRef = useRef(null);

  useEffect(() => {
    if (open && !hidden) textareaRef.current?.focus();
  }, [open, hidden]);

  const tabIndex = open && !hidden ? 0 : -1;

  return (
    <div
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
        onClick={() => setOpen(true)}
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
          <button type="button" tabIndex={tabIndex} aria-label="Cerrar notas" onClick={() => setOpen(false)}>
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
