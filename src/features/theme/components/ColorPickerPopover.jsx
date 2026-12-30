import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Pipette } from 'lucide-react';

const MARGIN = 12;

const clamp = (n, min, max) => Math.min(max, Math.max(min, n));

const hexToHsv = (hex) => {
  const safe = /^#[0-9a-fA-F]{6}$/.test(hex) ? hex : '#c4befc';
  const r = parseInt(safe.slice(1, 3), 16) / 255;
  const g = parseInt(safe.slice(3, 5), 16) / 255;
  const b = parseInt(safe.slice(5, 7), 16) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  let h = 0;
  if (d !== 0) {
    if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) * 60;
    else if (max === g) h = ((b - r) / d + 2) * 60;
    else h = ((r - g) / d + 4) * 60;
  }
  const s = max === 0 ? 0 : (d / max) * 100;
  const v = max * 100;
  return { h, s, v };
};

const hsvToHex = ({ h, s, v }) => {
  const sn = s / 100;
  const vn = v / 100;
  const c = vn * sn;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = vn - c;
  let r = 0;
  let g = 0;
  let b = 0;
  if (h < 60) [r, g, b] = [c, x, 0];
  else if (h < 120) [r, g, b] = [x, c, 0];
  else if (h < 180) [r, g, b] = [0, c, x];
  else if (h < 240) [r, g, b] = [0, x, c];
  else if (h < 300) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];
  const toHex = (n) => Math.round((n + m) * 255).toString(16).padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
};

export default function ColorPickerPopover({ value, onChange, label }) {
  const [open, setOpen] = useState(false);
  const [hsv, setHsv] = useState(() => hexToHsv(value));
  const [hexInput, setHexInput] = useState(value);
  const [pos, setPos] = useState({ top: MARGIN, left: MARGIN });
  const triggerRef = useRef(null);
  const popoverRef = useRef(null);
  const areaRef = useRef(null);

  useEffect(() => {
    setHsv(hexToHsv(value));
    setHexInput(value);
  }, [value]);

  const updatePosition = useCallback(() => {
    const trigger = triggerRef.current;
    const popover = popoverRef.current;
    if (!trigger || !popover) return;
    const rect = trigger.getBoundingClientRect();
    const width = popover.offsetWidth;
    const height = popover.offsetHeight;
    const maxLeft = Math.max(MARGIN, window.innerWidth - width - MARGIN);
    const maxTop = Math.max(MARGIN, window.innerHeight - height - MARGIN);
    const preferredLeft = rect.right - width;
    const spaceBelow = window.innerHeight - rect.bottom - MARGIN;
    const preferredTop = spaceBelow >= height + 8 ? rect.bottom + 8 : rect.top - height - 8;
    setPos({
      left: clamp(preferredLeft, MARGIN, maxLeft),
      top: clamp(preferredTop, MARGIN, maxTop),
    });
  }, []);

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
      if (popoverRef.current?.contains(e.target) || triggerRef.current?.contains(e.target)) return;
      setOpen(false);
    };
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        setOpen(false);
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('keydown', onKeyDown, true);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown, true);
    };
  }, [open]);

  const commitHsv = (next) => {
    setHsv(next);
    const hex = hsvToHex(next);
    setHexInput(hex);
    onChange(hex);
  };

  const pickFromArea = (clientX, clientY) => {
    const area = areaRef.current;
    if (!area) return;
    const rect = area.getBoundingClientRect();
    const s = clamp(((clientX - rect.left) / rect.width) * 100, 0, 100);
    const v = clamp((1 - (clientY - rect.top) / rect.height) * 100, 0, 100);
    commitHsv({ ...hsv, s, v });
  };

  const onAreaPointerDown = (e) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    pickFromArea(e.clientX, e.clientY);
  };

  const onAreaPointerMove = (e) => {
    if (e.buttons !== 1) return;
    pickFromArea(e.clientX, e.clientY);
  };

  const onHexChange = (e) => {
    const next = e.target.value;
    setHexInput(next);
    if (/^#[0-9a-fA-F]{6}$/.test(next)) {
      setHsv(hexToHsv(next));
      onChange(next.toLowerCase());
    }
  };

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        aria-label={label}
        aria-expanded={open}
        title={label}
        onClick={() => setOpen((o) => !o)}
        className="flex h-8 w-8 items-center justify-center rounded-full border border-white/25 shadow-sm transition hover:scale-105 md:h-6 md:w-6"
        style={{
          background: 'conic-gradient(#f43f5e, #f59e0b, #10b981, #06b6d4, #8b5cf6, #f43f5e)',
        }}
      >
        <span className="flex h-4 w-4 items-center justify-center rounded-full bg-black/55 text-white">
          <Pipette size={10} />
        </span>
      </button>

      {open &&
        createPortal(
          <div
            ref={popoverRef}
            data-color-picker-popover="true"
            role="dialog"
            aria-label={label}
            className="glass fixed z-50 w-56 space-y-3 rounded-xl p-3 shadow-2xl"
            style={{ top: pos.top, left: pos.left }}
          >
            <div
              ref={areaRef}
              onPointerDown={onAreaPointerDown}
              onPointerMove={onAreaPointerMove}
              className="relative h-32 w-full cursor-crosshair touch-none overflow-hidden rounded-lg border border-white/15"
              style={{ backgroundColor: `hsl(${hsv.h} 100% 50%)` }}
            >
              <div className="absolute inset-0 bg-gradient-to-r from-white to-transparent" />
              <div className="absolute inset-0 bg-gradient-to-t from-black to-transparent" />
              <span
                className="pointer-events-none absolute h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow"
                style={{ left: `${hsv.s}%`, top: `${100 - hsv.v}%`, backgroundColor: value }}
              />
            </div>

            <input
              type="range"
              min="0"
              max="359"
              aria-label="Matiz"
              value={Math.round(hsv.h)}
              onChange={(e) => commitHsv({ ...hsv, h: Number(e.target.value) })}
              className="h-2.5 w-full cursor-pointer appearance-none rounded-full"
              style={{
                background: 'linear-gradient(to right, #f00, #ff0, #0f0, #0ff, #00f, #f0f, #f00)',
              }}
            />

            <div className="flex items-center gap-2">
              <span className="h-6 w-6 shrink-0 rounded-md border border-white/20" style={{ backgroundColor: value }} />
              <input
                type="text"
                aria-label="Código hexadecimal"
                value={hexInput}
                onChange={onHexChange}
                maxLength={7}
                className="field clock w-full text-xs uppercase"
              />
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
