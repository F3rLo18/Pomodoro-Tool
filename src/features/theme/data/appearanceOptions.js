export const BACKGROUNDS = ['estudio', 'lago', 'cafe', 'aurora'].map((name) => ({
  name, url: `/backgrounds/${name}.jpg`,
}));
export const PRIMARY_COLORS = ['#1e1c28', '#0f172a', '#132a24', '#2a1829', '#1e293b', '#2c1e16'];
export const ACCENTS = ['#c4befc', '#f59e30', '#10b981', '#f43f5e', '#06b6d4', '#8b5cf6'];
export const SLIDERS = [
  { key: 'cardOpacity', label: 'Opacidad de tarjetas', min: 0.2, max: 1, step: 0.02, show: (v) => `${Math.round(v * 100)}%` },
  { key: 'cardBlur', label: 'Desenfoque (Blur)', min: 0, max: 40, step: 1, show: (v) => `${v}px` },
  { key: 'overlay', label: 'Oscurecimiento del fondo', min: 0.2, max: 0.85, step: 0.01, show: (v) => `${Math.round(v * 100)}%` },
];
