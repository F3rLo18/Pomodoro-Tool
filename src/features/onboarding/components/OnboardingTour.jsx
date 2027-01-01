import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

const MARGIN = 12;
const SPOTLIGHT_PAD = 8;
const CARD_GAP = 14;

const clamp = (n, min, max) => Math.min(max, Math.max(min, n));

const getVisibleElements = (targetId) => {
  if (!targetId) return [];
  return Array.from(document.querySelectorAll(`[data-tour="${targetId}"]`)).filter((el) => {
    const style = window.getComputedStyle(el);
    return (
      el.offsetWidth > 0 &&
      el.offsetHeight > 0 &&
      style.visibility !== 'hidden' &&
      style.display !== 'none'
    );
  });
};

const computeTargetRect = (targetId) => {
  const elements = getVisibleElements(targetId);
  if (elements.length === 0) return null;

  let top = Infinity;
  let left = Infinity;
  let right = -Infinity;
  let bottom = -Infinity;

  elements.forEach((el) => {
    const r = el.getBoundingClientRect();
    if (r.width === 0 || r.height === 0) return;
    top = Math.min(top, r.top);
    left = Math.min(left, r.left);
    right = Math.max(right, r.right);
    bottom = Math.max(bottom, r.bottom);
  });

  if (!Number.isFinite(top)) return null;

  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const paddedTop = clamp(top - SPOTLIGHT_PAD, 4, vh - 8);
  const paddedLeft = clamp(left - SPOTLIGHT_PAD, 4, vw - 8);
  const paddedRight = clamp(right + SPOTLIGHT_PAD, paddedLeft + 8, vw - 4);
  const paddedBottom = clamp(bottom + SPOTLIGHT_PAD, paddedTop + 8, vh - 4);

  return {
    top: paddedTop,
    left: paddedLeft,
    width: paddedRight - paddedLeft,
    height: paddedBottom - paddedTop,
    right: paddedRight,
    bottom: paddedBottom,
  };
};

export default function OnboardingTour({ tour }) {
  const { isOpen, stepIndex, currentStep, totalSteps, nextStep, prevStep, skipOrFinish } = tour;
  const [spotlightRect, setSpotlightRect] = useState(null);
  const [cardPos, setCardPos] = useState(null);
  const cardRef = useRef(null);

  const measure = useCallback(() => {
    if (!isOpen) return;
    if (!currentStep?.target) {
      setSpotlightRect(null);
      return;
    }
    setSpotlightRect(computeTargetRect(currentStep.target));
  }, [isOpen, currentStep?.target]);

  // Auto-scroll target into view when switching steps (especially helpful on Android)
  useEffect(() => {
    if (!isOpen || !currentStep?.target) {
      setSpotlightRect(null);
      return undefined;
    }
    const elements = getVisibleElements(currentStep.target);
    const primaryEl = elements[0];
    if (primaryEl) {
      const r = primaryEl.getBoundingClientRect();
      const outOfView = r.top < 72 || r.bottom > window.innerHeight - 96;
      if (outOfView) {
        primaryEl.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'nearest' });
      }
    }
    measure();
    const rafId = requestAnimationFrame(measure);
    const settleId = setTimeout(measure, 360);
    return () => {
      cancelAnimationFrame(rafId);
      clearTimeout(settleId);
    };
  }, [isOpen, currentStep?.target, measure]);

  // Track scroll & resize while tour is open
  useEffect(() => {
    if (!isOpen) return undefined;
    const onUpdate = () => measure();
    window.addEventListener('resize', onUpdate);
    window.addEventListener('scroll', onUpdate, true);
    return () => {
      window.removeEventListener('resize', onUpdate);
      window.removeEventListener('scroll', onUpdate, true);
    };
  }, [isOpen, measure]);

  // Keyboard navigation (ArrowLeft, ArrowRight, Escape)
  useEffect(() => {
    if (!isOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        skipOrFinish();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        nextStep();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        prevStep();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [isOpen, nextStep, prevStep, skipOrFinish]);

  // Compute smart clamped tooltip card position around spotlightRect
  useLayoutEffect(() => {
    if (!isOpen) return;
    const card = cardRef.current;
    if (!card) return;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const cardW = card.offsetWidth || Math.min(344, vw - MARGIN * 2);
    const cardH = card.offsetHeight || 200;

    if (!spotlightRect) {
      setCardPos({
        left: clamp((vw - cardW) / 2, MARGIN, Math.max(MARGIN, vw - cardW - MARGIN)),
        top: clamp((vh - cardH) / 2, MARGIN, Math.max(MARGIN, vh - cardH - MARGIN)),
      });
      return;
    }

    const spaceBelow = vh - spotlightRect.bottom - MARGIN;
    const spaceAbove = spotlightRect.top - MARGIN;
    const spaceRight = vw - spotlightRect.right - MARGIN;
    const spaceLeft = spotlightRect.left - MARGIN;

    const centeredLeft = spotlightRect.left + spotlightRect.width / 2 - cardW / 2;
    const centeredTop = spotlightRect.top + spotlightRect.height / 2 - cardH / 2;

    let top;
    let left;

    if (spaceBelow >= cardH + CARD_GAP) {
      top = spotlightRect.bottom + CARD_GAP;
      left = centeredLeft;
    } else if (spaceAbove >= cardH + CARD_GAP) {
      top = spotlightRect.top - cardH - CARD_GAP;
      left = centeredLeft;
    } else if (spaceRight >= cardW + CARD_GAP) {
      left = spotlightRect.right + CARD_GAP;
      top = centeredTop;
    } else if (spaceLeft >= cardW + CARD_GAP) {
      left = spotlightRect.left - cardW - CARD_GAP;
      top = centeredTop;
    } else {
      // Compact mobile fallback for very tall targets: anchor to bottom or top with most breathing room
      left = centeredLeft;
      top = spaceAbove > spaceBelow ? MARGIN : vh - cardH - MARGIN;
    }

    setCardPos({
      left: clamp(left, MARGIN, Math.max(MARGIN, vw - cardW - MARGIN)),
      top: clamp(top, MARGIN, Math.max(MARGIN, vh - cardH - MARGIN)),
    });
  }, [isOpen, spotlightRect, stepIndex]);

  if (!isOpen || !currentStep) return null;

  const isLastStep = stepIndex === totalSteps - 1;

  return createPortal(
    <div className="fixed inset-0 z-50" aria-live="polite">
      {/* Click shield blocking accidental background interactions during the tour */}
      <div
        aria-hidden="true"
        className={`fixed inset-0 transition-opacity duration-300 ease-out ${
          spotlightRect ? 'bg-transparent' : 'bg-black/70 backdrop-blur-[2px]'
        }`}
      />

      {/* Animated Spotlight cutout around the real UI section */}
      {spotlightRect && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed rounded-2xl transition-all duration-300 ease-out"
          style={{
            top: spotlightRect.top,
            left: spotlightRect.left,
            width: spotlightRect.width,
            height: spotlightRect.height,
            border: '2px solid var(--accent-color)',
            boxShadow: '0 0 0 9999px rgba(8, 8, 16, 0.74), 0 0 24px rgba(196, 190, 252, 0.25)',
          }}
        />
      )}

      {/* Explanatory .glass card strictly clamped inside viewport */}
      <div
        ref={cardRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="onboarding-tour-title"
        aria-describedby="onboarding-tour-desc"
        className="glass fixed z-10 w-[min(21.5rem,calc(100vw-24px))] space-y-3.5 rounded-2xl p-4 text-sm shadow-2xl transition-all duration-300 ease-out"
        style={
          cardPos
            ? { top: cardPos.top, left: cardPos.left }
            : { top: '50%', left: '50%', transform: 'translate(-50%, -50%)' }
        }
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="clock text-xs font-medium text-accent">
              Paso {stepIndex + 1} de {totalSteps}
            </span>
            <div className="flex items-center gap-1" aria-hidden="true">
              {Array.from({ length: totalSteps }).map((_, i) => (
                <span
                  key={i}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    i === stepIndex ? 'w-4 bg-[var(--accent-color)]' : 'w-1.5 bg-white/25'
                  }`}
                />
              ))}
            </div>
          </div>
          <button
            type="button"
            aria-label="Cerrar guía"
            onClick={skipOrFinish}
            className="opacity-75 transition hover:text-accent hover:opacity-100"
          >
            <X size={16} />
          </button>
        </div>

        <div className="space-y-1.5">
          <h2 id="onboarding-tour-title" className="text-base font-semibold leading-snug">
            {currentStep.title}
          </h2>
          <p id="onboarding-tour-desc" className="text-sm leading-relaxed opacity-90">
            {currentStep.description}
          </p>
        </div>

        <div className="flex items-center justify-between gap-2 pt-1">
          {!isLastStep ? (
            <button
              type="button"
              onClick={skipOrFinish}
              className="text-xs opacity-75 transition-colors duration-200 hover:text-accent hover:underline hover:opacity-100 underline-offset-4"
            >
              Saltar guía
            </button>
          ) : (
            <span />
          )}

          <div className="flex items-center gap-2">
            {stepIndex > 0 && (
              <button type="button" onClick={prevStep} className="btn glass !px-3.5 !py-1.5 text-xs">
                Anterior
              </button>
            )}
            <button type="button" onClick={nextStep} className="btn btn-accent !px-4 !py-1.5 text-xs">
              {isLastStep ? '¡Empezar!' : 'Siguiente'}
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
