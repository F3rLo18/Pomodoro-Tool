export const MODES = {
  focus: { label: 'Enfoque', title: 'Sesión de enfoque' },
  short: { label: 'Descanso corto', title: 'Descanso corto' },
  long: { label: 'Descanso largo', title: 'Descanso largo' },
};

export const DEFAULT_POMODORO_CONFIG = {
  durations: { focus: 25, short: 5, long: 15 },
  longEvery: 4,
  dailyGoal: 6,
  autoStartBreaks: true,
  autoStartFocus: false,
  sound: true,
  showInTitle: true,
};
