import { useEffect, useState } from 'react';
import { Timer } from '../features/pomodoro';
import { TaskPanel } from '../features/tasks';
import { useApp } from '../shared/context/AppContext';
import Header from './components/Header';

export default function App() {
  const { config, timer } = useApp();
  const [zen, setZen] = useState(false);

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && setZen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const shade = `rgb(8 8 16 / calc(var(--bg-overlay) + ${timer.mode === 'focus' ? 0 : -0.12}))`;

  return (
    <div
      className="flex min-h-screen flex-col gap-6 bg-cover bg-center p-4 md:p-6"
      style={{
        backgroundImage: `linear-gradient(${shade}, ${shade}), url("${config.theme.background}"), linear-gradient(160deg, #1b2038, #3a2a35)`,
      }}
    >
      <Header zen={zen} onToggleZen={() => setZen((v) => !v)} />
      <main
        className={`mx-auto grid w-full max-w-5xl flex-1 items-center justify-items-center gap-8 ${
          zen ? '' : 'lg:grid-cols-[1fr_24rem]'
        }`}
      >
        <Timer />
        {!zen && <TaskPanel />}
      </main>
    </div>
  );
}
