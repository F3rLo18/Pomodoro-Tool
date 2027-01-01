import { useCallback, useState } from 'react';
import { YouTubePlayer } from '../features/music';
import { BrainDumpModal } from '../features/notes';
import { OnboardingTour, useOnboardingTour } from '../features/onboarding';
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
  const [mobileNotesOpen, setMobileNotesOpen] = useState(false);
  const tour = useOnboardingTour();

  useEscape(useCallback(() => setZen(false), []), zen && !customizing && !tour.isOpen);

  const handleStartTour = useCallback(() => {
    setZen(false);
    setCustomizing(false);
    setMobileNotesOpen(false);
    tour.startTour();
  }, [tour.startTour]);

  const shade = 'rgb(var(--primary-rgb) / var(--bg-overlay))';

  return (
    <div
      className="relative flex min-h-dvh flex-col gap-3 overflow-x-hidden bg-cover bg-center p-3.5 pb-[calc(6rem+env(safe-area-inset-bottom))] sm:p-4 sm:pb-[calc(6.25rem+env(safe-area-inset-bottom))] lg:h-dvh lg:overflow-hidden lg:px-6 lg:py-4"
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
      <Header
        zen={zen}
        onToggleZen={() => setZen((v) => !v)}
        onCustomize={() => setCustomizing(true)}
        onStartTour={handleStartTour}
      />
      <main className="relative z-20 grid min-h-0 w-full flex-1 grid-cols-1 items-center gap-5 lg:grid-cols-[1fr_auto_1fr] lg:gap-6">
        <div className="hidden lg:block lg:justify-self-start lg:pl-4">
          <BrainDumpModal hidden={zen} />
        </div>
        <div className="w-full max-w-md justify-self-center transition-all duration-500 ease-in-out lg:w-auto lg:max-w-none">
          <Timer zen={zen} onOpenNotes={() => setMobileNotesOpen(true)} />
        </div>
        <div
          aria-hidden={zen}
          className={`w-full max-w-md justify-self-center transition-all duration-500 ease-in-out lg:max-w-sm lg:justify-self-end ${
            zen
              ? 'pointer-events-none translate-x-10 scale-95 opacity-0'
              : 'pointer-events-auto translate-x-0 scale-100 opacity-100'
          }`}
        >
          <TaskPanel />
        </div>
        <div
          aria-hidden={zen}
          className={`flex justify-center pt-1 transition-all duration-500 ease-in-out lg:hidden ${
            zen
              ? 'pointer-events-none translate-y-4 scale-95 opacity-0'
              : 'pointer-events-auto translate-y-0 scale-100 opacity-100'
          }`}
        >
          <DonateButton hidden={zen} />
        </div>
      </main>
      <footer
        aria-hidden={zen}
        className={`fixed inset-x-3 bottom-3 z-30 pb-[env(safe-area-inset-bottom)] transition-all duration-500 ease-in-out lg:static lg:inset-auto lg:z-20 lg:flex lg:shrink-0 lg:flex-wrap lg:items-end lg:justify-between lg:gap-3 lg:pb-0 ${
          zen
            ? 'pointer-events-none translate-y-6 scale-95 opacity-0'
            : 'pointer-events-auto translate-y-0 scale-100 opacity-100'
        }`}
      >
        <YouTubePlayer />
        <div className="hidden lg:block">
          <DonateButton hidden={zen} />
        </div>
      </footer>
      <BrainDumpModal
        variant="mobile"
        hidden={zen}
        open={mobileNotesOpen}
        onClose={() => setMobileNotesOpen(false)}
      />
      <CustomizationDrawer open={customizing} onClose={() => setCustomizing(false)} />
      <OnboardingTour tour={tour} />
    </div>
  );
}
