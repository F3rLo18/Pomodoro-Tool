import { CircleHelp, Eye, EyeOff, Pencil, Timer as Logo } from 'lucide-react';
import { AccountMenu } from '../../features/auth';
import { useApp } from '../../shared/context/AppContext';

export default function Header({ zen, onToggleZen, onCustomize, onStartTour }) {
  const { completedToday, config } = useApp();
  return (
    <header className="relative z-30 flex flex-col gap-2.5 lg:grid lg:grid-cols-[1fr_auto_1fr] lg:items-start lg:gap-x-3 lg:gap-y-2">
      <div className="flex items-center justify-between gap-2 lg:contents">
        <h1
          aria-hidden={zen}
          className={`flex items-center gap-2 whitespace-nowrap text-sm font-semibold transition-all duration-500 ease-in-out sm:text-base lg:col-start-1 lg:row-start-1 lg:justify-self-start ${
            zen ? 'pointer-events-none -translate-y-2 opacity-0' : 'pointer-events-auto translate-y-0 opacity-100'
          }`}
        >
          <span className="glass rounded-full p-1.5 text-accent lg:p-2">
            <Logo size={17} />
          </span>
          Pomodoro Tool
        </h1>

        <div className="flex items-center gap-1.5 lg:col-start-3 lg:row-span-2 lg:row-start-1 lg:grid lg:grid-cols-[auto_auto] lg:justify-items-end lg:gap-x-2 lg:gap-y-0 lg:justify-self-end">
          <button
            type="button"
            data-tour="customize-zen"
            tabIndex={zen ? -1 : 0}
            aria-hidden={zen}
            aria-label="Personalizar interfaz y tiempos"
            title="Personalizar interfaz/tiempos"
            className={`btn glass flex h-9 w-9 items-center justify-center whitespace-nowrap !p-0 transition-all duration-500 ease-in-out lg:col-start-1 lg:row-start-1 lg:h-auto lg:w-auto lg:gap-2 lg:!px-4 lg:!py-2 ${
              zen
                ? 'pointer-events-none -translate-y-2 scale-95 opacity-0 lg:mb-0'
                : 'pointer-events-auto translate-y-0 scale-100 opacity-100 lg:mb-2'
            }`}
            onClick={onCustomize}
          >
            <Pencil size={15} />
            <span className="hidden lg:inline">Personalizar interfaz/tiempos</span>
          </button>

          <button
            type="button"
            data-tour="customize-zen"
            aria-label={zen ? 'Salir del modo concentración' : 'Modo concentración'}
            title={zen ? 'Salir del modo concentración' : 'Modo concentración'}
            className={`btn glass flex items-center justify-center whitespace-nowrap transition-all duration-500 ease-in-out lg:col-span-2 lg:row-start-2 lg:h-auto lg:w-auto lg:gap-2 lg:!px-4 lg:!py-2 ${
              zen
                ? 'fixed right-3.5 top-3.5 z-30 gap-1.5 !px-3.5 !py-2 text-xs lg:static lg:text-sm'
                : 'h-9 w-9 !p-0'
            }`}
            onClick={onToggleZen}
          >
            {zen ? <Eye size={15} /> : <EyeOff size={15} />}
            {zen ? (
              <span>Salir del modo concentración</span>
            ) : (
              <span className="hidden lg:inline">Modo concentración</span>
            )}
          </button>

          <div
            aria-hidden={zen}
            className={`relative z-20 transition-all duration-500 ease-in-out lg:col-start-2 lg:row-start-1 lg:grid ${
              zen
                ? 'pointer-events-none -translate-y-2 scale-95 opacity-0 lg:mb-0 lg:grid-rows-[0fr]'
                : 'pointer-events-auto scale-100 opacity-100 lg:mb-2 lg:grid-rows-[1fr]'
            }`}
          >
            <div className={zen ? 'overflow-hidden' : 'overflow-visible'}>
              <AccountMenu />
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2 lg:contents">
        <button
          type="button"
          tabIndex={zen ? -1 : 0}
          aria-hidden={zen}
          onClick={onStartTour}
          className={`btn glass inline-flex items-center gap-1.5 whitespace-nowrap !px-3 !py-1 text-xs transition-all duration-500 ease-in-out lg:col-start-1 lg:row-start-2 lg:justify-self-start ${
            zen
              ? 'pointer-events-none -translate-y-2 scale-95 opacity-0'
              : 'pointer-events-auto translate-y-0 scale-100 opacity-85 hover:border-accent hover:text-accent hover:opacity-100'
          }`}
        >
          <CircleHelp size={14} className="shrink-0 text-accent" />
          <span>Guía de uso</span>
        </button>

        <p
          aria-hidden={zen}
          className={`glass clock rounded-full px-4 py-1.5 text-xs transition-all duration-500 ease-in-out lg:col-start-2 lg:row-start-1 lg:justify-self-center ${
            zen ? 'pointer-events-none -translate-y-2 opacity-0' : 'pointer-events-auto translate-y-0 opacity-100'
          }`}
        >
          <span className="text-accent">● </span>
          {completedToday}/{config.pomodoro.dailyGoal} Pomodoros hoy
        </p>
      </div>
    </header>
  );
}
