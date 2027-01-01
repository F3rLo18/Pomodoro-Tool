import { useCallback, useEffect, useState } from 'react';
import { storageService } from '../../../shared/services/storageService';
import { TOUR_STEPS } from '../data/tourSteps';

const TOUR_STORAGE_KEY = 'tourCompleted';

export function useOnboardingTour() {
  const [isOpen, setIsOpen] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);

  useEffect(() => {
    const completed = storageService.load(TOUR_STORAGE_KEY, false);
    if (completed) return undefined;
    const timerId = setTimeout(() => {
      setStepIndex(0);
      setIsOpen(true);
    }, 350);
    return () => clearTimeout(timerId);
  }, []);

  const markCompleted = useCallback(() => {
    try {
      storageService.save(TOUR_STORAGE_KEY, true, { source: 'local' });
    } catch {
      // Ignore storage quota errors
    }
  }, []);

  const startTour = useCallback(() => {
    setStepIndex(0);
    setIsOpen(true);
  }, []);

  const skipOrFinish = useCallback(() => {
    setIsOpen(false);
    markCompleted();
  }, [markCompleted]);

  const nextStep = useCallback(() => {
    setStepIndex((prev) => {
      if (prev >= TOUR_STEPS.length - 1) {
        setIsOpen(false);
        markCompleted();
        return prev;
      }
      return prev + 1;
    });
  }, [markCompleted]);

  const prevStep = useCallback(() => {
    setStepIndex((prev) => Math.max(0, prev - 1));
  }, []);

  return {
    isOpen,
    stepIndex,
    currentStep: TOUR_STEPS[stepIndex] ?? TOUR_STEPS[0],
    totalSteps: TOUR_STEPS.length,
    startTour,
    nextStep,
    prevStep,
    skipOrFinish,
  };
}
