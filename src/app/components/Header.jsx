import { Eye, EyeOff, Pencil, Timer as Logo } from 'lucide-react';
import { AccountMenu } from '../../features/auth';
import { useApp } from '../../shared/context/AppContext';

export default function Header({ zen, onToggleZen, onCustomize }) {
  const { completedToday, config } = useApp();
  return (
    <header className="relative z-30 grid grid-cols-1 items-start gap-3 md:grid-cols-[1fr_auto_1fr]">
      <h1
        aria-hidden={zen}
        className={`flex items-center gap-2 justify-self-start font-semibold transition-all duration-500 ease-in-out ${
          zen ? 'pointer-events-none -translate-y-2 opacity-0' : 'pointer-events-auto translate-y-0 opacity-100'
        }`}
      >
        <span className="glass rounded-full p-2 text-accent"><Logo size={18} /></span>Pomodoro Tool
      </h1>
      <p
        aria-hidden={zen}
        className={`glass clock justify-self-center rounded-full px-4 py-1.5 text-xs transition-all duration-500 ease-in-out ${
          zen ? 'pointer-events-none -translate-y-2 opacity-0' : 'pointer-events-auto translate-y-0 opacity-100'
        }`}
      >
        <span className="text-accent">● </span>{completedToday}/{config.pomodoro.dailyGoal} Pomodoros hoy
      </p>
      <div className="flex flex-col items-end justify-self-end">
        <div
          aria-hidden={zen}
          className={`relative z-20 grid transition-all duration-500 ease-in-out ${
            zen
              ? 'pointer-events-none mb-0 -translate-y-2 grid-rows-[0fr] opacity-0'
              : 'mb-2 grid-rows-[1fr] opacity-100'
          }`}
        >
          <div className={zen ? 'overflow-hidden' : 'overflow-visible'}>
            <div className="flex flex-nowrap items-center gap-2">
              <button
                type="button"
                tabIndex={zen ? -1 : 0}
                className="btn glass flex items-center gap-2 whitespace-nowrap"
                onClick={onCustomize}
              >
                <Pencil size={15} />Personalizar interfaz/tiempos
              </button>
              <AccountMenu />
            </div>
          </div>
        </div>
        <button
          type="button"
          className="btn glass flex items-center gap-2 whitespace-nowrap transition-all duration-500 ease-in-out"
          onClick={onToggleZen}
        >
          {zen ? <Eye size={15} /> : <EyeOff size={15} />}
          {zen ? 'Salir de modo concentración' : 'Modo concentración'}
        </button>
      </div>
    </header>
  );
}
