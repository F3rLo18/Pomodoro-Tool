import { useLocalStorage } from '../../../shared/hooks/useLocalStorage';

const today = () => new Date().toLocaleDateString('sv');

export function usePomodoroStats() {
  const [stats, setStats] = useLocalStorage('stats', { date: today(), count: 0 });
  const completedToday = stats.date === today() ? stats.count : 0;

  const incrementCompletedToday = () => {
    setStats({ date: today(), count: completedToday + 1 });
  };

  return { completedToday, incrementCompletedToday };
}
