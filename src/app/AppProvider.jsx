import { AuthProvider } from '../features/auth';
import { DEFAULT_POMODORO_CONFIG, usePomodoro, usePomodoroStats } from '../features/pomodoro';
import { useTasks } from '../features/tasks';
import { DEFAULT_THEME_CONFIG, useTheme } from '../features/theme';
import { AppContext } from '../shared/context/AppContext';
import { useLocalStorage } from '../shared/hooks/useLocalStorage';

const DEFAULT_CONFIG = {
  theme: DEFAULT_THEME_CONFIG,
  pomodoro: DEFAULT_POMODORO_CONFIG,
};

export function AppProvider({ children }) {
  const [config, setConfig] = useLocalStorage('config', DEFAULT_CONFIG);
  const { tasks, activeTask, taskActions, incrementActiveTaskDone } = useTasks();
  const { completedToday, incrementCompletedToday } = usePomodoroStats();

  useTheme(config.theme);

  const onFocusComplete = () => {
    incrementCompletedToday();
    incrementActiveTaskDone();
  };

  const timer = usePomodoro(config.pomodoro, completedToday, onFocusComplete);

  return (
    <AuthProvider>
      <AppContext.Provider value={{ config, setConfig, tasks, activeTask, taskActions, completedToday, timer }}>
        {children}
      </AppContext.Provider>
    </AuthProvider>
  );
}
