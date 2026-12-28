import { Eye, EyeOff, Timer as Logo } from 'lucide-react';
import { useApp } from '../../shared/context/AppContext';

export default function Header({ zen, onToggleZen }) {
  const { completedToday, config } = useApp();
  return (
    <header className="flex flex-wrap items-center justify-between gap-3">
      <h1 className="flex items-center gap-2 font-semibold">
        <span className="glass rounded-full p-2 text-accent"><Logo size={18} /></span>Pomodoro Tool
      </h1>
      <p className="glass clock rounded-full px-4 py-1.5 text-xs">
        <span className="text-accent">● </span>{completedToday}/{config.pomodoro.dailyGoal} Pomodoros hoy
      </p>
      <button className="btn glass flex items-center gap-2" onClick={onToggleZen}>
        {zen ? <Eye size={15} /> : <EyeOff size={15} />}{zen ? 'Expandir' : 'Contraer'}
      </button>
    </header>
  );
}
