import { useEffect } from 'react';

const inkFor = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  return r * 0.299 + g * 0.587 + b * 0.114 > 150 ? '#16123a' : '#ffffff';
};

export function useTheme({ accent, cardOpacity, cardBlur, overlay }) {
  useEffect(() => {
    const vars = {
      '--accent-color': accent, '--accent-ink': inkFor(accent),
      '--card-opacity': cardOpacity, '--card-blur': `${cardBlur}px`, '--bg-overlay': overlay,
    };
    Object.entries(vars).forEach(([k, v]) => document.documentElement.style.setProperty(k, v));
  }, [accent, cardOpacity, cardBlur, overlay]);
}
