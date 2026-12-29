export const MODES = {
  focus: { label: 'Estudio', title: 'Sesión de estudio' },
  break: { label: 'Descanso', title: 'Tiempo de descanso' },
};

export const DEFAULT_POMODORO_CONFIG = {
  durations: { focus: 25, break: 5 },
  dailyGoal: 6,
  autoStartBreaks: true,
  autoStartFocus: false,
  sound: true,
  showInTitle: true,
};
