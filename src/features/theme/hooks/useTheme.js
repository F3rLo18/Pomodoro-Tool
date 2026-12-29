import { useEffect } from 'react';
import { DEFAULT_THEME_CONFIG } from '../data/themeDefaults';

const hexToRgb = (hex) => {
  const safe = /^#[0-9a-fA-F]{6}$/.test(hex) ? hex : DEFAULT_THEME_CONFIG.primary;
  return [1, 3, 5].map((i) => parseInt(safe.slice(i, i + 2), 16));
};

const rgbToHex = (rgb) =>
  `#${rgb.map((c) => Math.round(Math.min(255, Math.max(0, c))).toString(16).padStart(2, '0')).join('')}`;

const mixRgb = (a, b, weight) => a.map((c, i) => c * (1 - weight) + b[i] * weight);

const luminance = ([r, g, b]) => r * 0.299 + g * 0.587 + b * 0.114;

const inkFor = (hex) => (luminance(hexToRgb(hex)) > 150 ? '#16123a' : '#ffffff');

export function useTheme({ primary = DEFAULT_THEME_CONFIG.primary, accent, cardOpacity, cardBlur, overlay }) {
  useEffect(() => {
    const primaryRgb = hexToRgb(primary);
    const accentRgb = hexToRgb(accent);
    const isLightPrimary = luminance(primaryRgb) > 155;
    const isLightAccent = luminance(accentRgb) > 150;

    // Solid high-contrast borders so elements stay clearly separated under any color combination
    const primaryBorder = rgbToHex(
      mixRgb(primaryRgb, isLightPrimary ? [30, 41, 59] : [226, 232, 240], 0.38),
    );
    const accentBorder = rgbToHex(
      mixRgb(accentRgb, isLightAccent ? [22, 18, 58] : [255, 255, 255], 0.35),
    );

    const vars = {
      '--primary-color': primary,
      '--primary-rgb': primaryRgb.join(' '),
      '--primary-ink': isLightPrimary ? '#141422' : '#f1f5f9',
      '--primary-border': primaryBorder,
      '--accent-color': accent,
      '--accent-rgb': accentRgb.join(' '),
      '--accent-ink': inkFor(accent),
      '--accent-border': accentBorder,
      '--card-opacity': cardOpacity,
      '--card-blur': `${cardBlur}px`,
      '--bg-overlay': overlay,
    };
    Object.entries(vars).forEach(([k, v]) => document.documentElement.style.setProperty(k, v));
  }, [primary, accent, cardOpacity, cardBlur, overlay]);
}
