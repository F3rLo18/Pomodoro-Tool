import { useCallback, useState } from 'react';
import { YouTubePlayer } from '../features/music';
import { BrainDumpModal } from '../features/notes';
import { CustomizationDrawer } from '../features/theme';
import { useEscape } from '../shared/hooks/useEscape';
import { Timer } from '../features/pomodoro';
import { TaskPanel } from '../features/tasks';
import { useApp } from '../shared/context/AppContext';
import DonateButton from './components/DonateButton';
import Header from './components/Header';

export default function App() {
  const { config } = useApp();
  const [zen, setZen] = useState(false);

  const [customizing, setCustomizing] = useState(false);
  useEscape(useCallback(() => setZen(false), []), zen && !customizing);

  const shade = 'rgb(var(--primary-rgb) / var(--bg-overlay))';

  return (
    <div
      className="relative flex min-h-dvh flex-col gap-3 overflow-x-hidden bg-cover bg-center p-4 md:px-6 md:py-4 lg:h-dvh lg:overflow-hidden"
      style={{
        backgroundImage: `linear-gradient(${shade}, ${shade}), url("${config.theme.background}"), linear-gradient(160deg, var(--primary-color), #3a2a35)`,
      }}
    >
      <div
        aria-hidden="true"
        className={`pointer-events-none fixed inset-0 z-10 bg-black/55 backdrop-blur-[2px] transition-opacity duration-500 ease-in-out ${
          zen ? 'opacity-100' : 'opacity-0'
        }`}
      />
      <Header zen={zen} onToggleZen={() => setZen((v) => !v)} onCustomize={() => setCustomizing(true)} />
      <main className="relative z-20 grid min-h-0 w-full flex-1 grid-cols-1 items-center gap-6 lg:grid-cols-[1fr_auto_1fr]">
        <div className="justify-self-center lg:justify-self-start lg:pl-4">
          <BrainDumpModal hidden={zen} />
        </div>
        <div className="justify-self-center transition-all duration-500 ease-in-out">
          <Timer zen={zen} />
        </div>
        <div
          aria-hidden={zen}
          className={`w-full max-w-sm justify-self-center transition-all duration-500 ease-in-out lg:justify-self-end ${
            zen
              ? 'pointer-events-none translate-x-10 scale-95 opacity-0'
              : 'pointer-events-auto translate-x-0 scale-100 opacity-100'
          }`}
        >
          <TaskPanel />
        </div>
      </main>
      <footer
        aria-hidden={zen}
        className={`relative z-20 flex shrink-0 flex-wrap items-end justify-between gap-3 transition-all duration-500 ease-in-out ${
          zen
            ? 'pointer-events-none translate-y-6 scale-95 opacity-0'
            : 'pointer-events-auto translate-y-0 scale-100 opacity-100'
        }`}
      >
        <YouTubePlayer />
        <DonateButton hidden={zen} />
      </footer>
      <CustomizationDrawer open={customizing} onClose={() => setCustomizing(false)} />
    </div>
  );
}
