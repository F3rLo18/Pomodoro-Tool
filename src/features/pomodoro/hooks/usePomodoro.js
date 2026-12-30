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

export const formatTime = (s) => {
  const hrs = Math.floor(s / 3600);
  const mins = Math.floor((s % 3600) / 60);
  const secs = s % 60;
  if (hrs > 0) {
    return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
};

export function usePomodoro(settings, completedToday, onFocusComplete) {
  const [viewedMode, setViewedMode] = useState('focus');
  const [activeMode, setActiveMode] = useState(null);
  const [endAt, setEndAt] = useState(null);
  const [left, setLeft] = useState(null);
  const [pendingStartMode, setPendingStartMode] = useState(null);

  const isActiveRunning = endAt !== null;
  const isViewingActive = activeMode === viewedMode;

  const durationMsFor = useCallback(
    (m) => {
      if (m === 'focus' && typeof settings.focusSeconds === 'number' && settings.focusSeconds > 0) {
        return settings.focusSeconds * 1000;
      }
      if (m === 'break' && typeof settings.breakSeconds === 'number' && settings.breakSeconds > 0) {
        return settings.breakSeconds * 1000;
      }
      return (settings.durations[m] ?? (m === 'break' ? settings.durations.short ?? 5 : 25)) * 60000;
    },
    [settings.durations, settings.focusSeconds, settings.breakSeconds],
  );

  const viewedTotal = durationMsFor(viewedMode);
  const activeTotal = activeMode ? durationMsFor(activeMode) : viewedTotal;
  const activeRemaining = activeMode ? (left ?? activeTotal) : viewedTotal;
  const activeSeconds = Math.ceil(activeRemaining / 1000);

  const displayedRemaining = isViewingActive ? activeRemaining : viewedTotal;
  const seconds = Math.ceil(displayedRemaining / 1000);
  const progress = Math.min(1, displayedRemaining / viewedTotal);
  const running = isViewingActive && isActiveRunning;

  const select = useCallback((next) => {
    setViewedMode(next);
  }, []);

  const getNextMode = (fromMode) => (fromMode === 'focus' ? 'break' : 'focus');

  const startModeNow = useCallback((targetMode, customRemainingMs = null) => {
    const durationMs = customRemainingMs ?? durationMsFor(targetMode);
    unlockAudio();
    if (window.Notification?.permission === 'default') Notification.requestPermission();
    setPendingStartMode(null);
    setViewedMode(targetMode);
    setActiveMode(targetMode);
    setLeft(durationMs);
    setEndAt(Date.now() + durationMs);
  }, [durationMsFor]);

  const finish = () => {
    const finishedMode = activeMode ?? viewedMode;
    const next = getNextMode(finishedMode);
    if (finishedMode === 'focus') onFocusComplete();
    if (settings.sound) playBell();
    if (window.Notification?.permission === 'granted') {
      new Notification(`${MODES[finishedMode].label} terminado`, { body: `Sigue: ${MODES[next].label}` });
    }
    const autoStart = next === 'focus' ? settings.autoStartFocus : settings.autoStartBreaks;
    setPendingStartMode(null);
    setViewedMode(next);
    if (autoStart) {
      const nextTotal = durationMsFor(next);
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
      ? `Pomodoro · ${formatTime(titleSeconds)} · ${MODES[titleMode].label}`
      : `Pomodoro · ${MODES[titleMode].label}`;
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
    const next = getNextMode(baseMode);
    setPendingStartMode(null);
    setActiveMode(null);
    setLeft(null);
    setEndAt(null);
    setViewedMode(next);
  };

  const addBreakTime = useCallback((extraMs = 5 * 60000) => {
    if (activeMode !== 'break') return;
    const maxMs = durationMsFor('break');
    if (endAt !== null) {
      const currentMs = Math.max(0, endAt - Date.now());
      if (currentMs >= maxMs) return;
      const nextMs = Math.min(maxMs, currentMs + extraMs);
      setLeft(nextMs);
      setEndAt(Date.now() + nextMs);
      return;
    }
    if (left !== null && left < maxMs) {
      setLeft(Math.min(maxMs, left + extraMs));
    }
  }, [activeMode, durationMsFor, endAt, left]);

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
    addBreakTime,
    reset,
    skip,
  };
}
