import { useCallback, useEffect, useRef, useState } from 'react';
import { MODES } from '../data/pomodoroDefaults';

let audio;
const unlockAudio = () => {
  audio ??= new AudioContext();
  audio.resume();
};
const playBell = () => {
  if (!audio) return;
  [880, 1318.5].forEach((freq, i) => {
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    const t = audio.currentTime + i * 0.18;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.2, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 1.6);
    osc.connect(gain).connect(audio.destination);
    osc.start(t);
    osc.stop(t + 1.6);
  });
};

export const formatTime = (s) =>
  `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

export function usePomodoro(settings, completedToday, onFocusComplete) {
  const [viewedMode, setViewedMode] = useState('focus');
  const [activeMode, setActiveMode] = useState(null);
  const [endAt, setEndAt] = useState(null);
  const [left, setLeft] = useState(null);
  const [pendingStartMode, setPendingStartMode] = useState(null);

  const isActiveRunning = endAt !== null;
  const isViewingActive = activeMode === viewedMode;

  const viewedTotal = settings.durations[viewedMode] * 60000;
  const activeTotal = activeMode ? settings.durations[activeMode] * 60000 : viewedTotal;
  const activeRemaining = activeMode ? (left ?? activeTotal) : viewedTotal;
  const activeSeconds = Math.ceil(activeRemaining / 1000);

  const displayedRemaining = isViewingActive ? activeRemaining : viewedTotal;
  const seconds = Math.ceil(displayedRemaining / 1000);
  const progress = displayedRemaining / viewedTotal;
  const running = isViewingActive && isActiveRunning;

  const select = useCallback((next) => {
    setViewedMode(next);
  }, []);

  const getNextMode = (fromMode, count) =>
    fromMode !== 'focus' ? 'focus' : count % settings.longEvery === 0 ? 'long' : 'short';

  const startModeNow = useCallback((targetMode, customRemainingMs = null) => {
    const durationMs = customRemainingMs ?? settings.durations[targetMode] * 60000;
    unlockAudio();
    if (window.Notification?.permission === 'default') Notification.requestPermission();
    setPendingStartMode(null);
    setViewedMode(targetMode);
    setActiveMode(targetMode);
    setLeft(durationMs);
    setEndAt(Date.now() + durationMs);
  }, [settings.durations]);

  const finish = () => {
    const finishedMode = activeMode ?? viewedMode;
    const count = completedToday + (finishedMode === 'focus' ? 1 : 0);
    const next = getNextMode(finishedMode, count);
    if (finishedMode === 'focus') onFocusComplete();
    if (settings.sound) playBell();
    if (window.Notification?.permission === 'granted') {
      new Notification(`${MODES[finishedMode].label} terminado`, { body: `Sigue: ${MODES[next].label}` });
    }
    const autoStart = next === 'focus' ? settings.autoStartFocus : settings.autoStartBreaks;
    setPendingStartMode(null);
    setViewedMode(next);
    if (autoStart) {
      const nextTotal = settings.durations[next] * 60000;
      setActiveMode(next);
      setLeft(nextTotal);
      setEndAt(Date.now() + nextTotal);
    } else {
      setActiveMode(null);
      setLeft(null);
      setEndAt(null);
    }
  };

  const finishRef = useRef(finish);
  finishRef.current = finish;

  useEffect(() => {
    if (!endAt) return undefined;
    const id = setInterval(() => {
      const ms = endAt - Date.now();
      if (ms > 0) return setLeft(ms);
      clearInterval(id);
      finishRef.current();
    }, 250);
    return () => clearInterval(id);
  }, [endAt]);

  useEffect(() => {
    const titleMode = activeMode ?? viewedMode;
    const titleSeconds = activeMode ? activeSeconds : seconds;
    document.title = settings.showInTitle
      ? `${formatTime(titleSeconds)} - ${MODES[titleMode].label}`
      : 'Pomodoro Tool';
  }, [activeMode, activeSeconds, viewedMode, seconds, settings.showInTitle]);

  const toggle = () => {
    if (isViewingActive && isActiveRunning) {
      setLeft(Math.max(0, endAt - Date.now()));
      setEndAt(null);
      return;
    }
    if (activeMode !== null && activeMode !== viewedMode) {
      setPendingStartMode(viewedMode);
      return;
    }
    const resumeMs = isViewingActive && left !== null ? left : null;
    startModeNow(viewedMode, resumeMs);
  };

  const confirmPendingStart = () => {
    if (!pendingStartMode) return;
    startModeNow(pendingStartMode);
  };

  const cancelPendingStart = () => {
    setPendingStartMode(null);
  };

  const reset = () => {
    if (activeMode !== null && activeMode !== viewedMode) return;
    setActiveMode(null);
    setLeft(null);
    setEndAt(null);
  };

  const skip = () => {
    const baseMode = activeMode ?? viewedMode;
    const next = getNextMode(baseMode, completedToday);
    setPendingStartMode(null);
    setActiveMode(null);
    setLeft(null);
    setEndAt(null);
    setViewedMode(next);
  };

  return {
    mode: viewedMode,
    activeMode,
    activeSeconds,
    isActiveRunning,
    running,
    seconds,
    progress,
    pendingStartMode,
    select,
    toggle,
    confirmPendingStart,
    cancelPendingStart,
    reset,
    skip,
  };
}
