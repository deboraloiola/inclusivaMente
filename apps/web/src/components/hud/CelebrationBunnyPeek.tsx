import React, { useEffect, useState } from 'react';
import { useSensory } from '../../context/SensoryContext';
import { ForwardIcon } from './AppIcons';
import { MascotSequence } from './MascotSequence';

interface CelebrationBunnyPeekProps {
  visible: boolean;
  onContinue?: () => void;
}

export function CelebrationBunnyPeek({ visible, onContinue }: CelebrationBunnyPeekProps) {
  const { prefs } = useSensory();
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mediaQuery.matches);
    const handleChange = (event: MediaQueryListEvent) => {
      setPrefersReducedMotion(event.matches);
    };
    mediaQuery.addEventListener('change', handleChange);
    return () => {
      mediaQuery.removeEventListener('change', handleChange);
    };
  }, []);

  return (
    <div
      aria-hidden={!visible}
      className={`pointer-events-none absolute bottom-full left-1/2 -translate-x-1/2 -mb-8 sm:-mb-10 z-20 flex items-center gap-2 sm:gap-4 transition-all duration-500 ease-out ${
        visible ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'
      }`}
    >
      <MascotSequence
        animation="celebrating"
        paused={!visible || prefersReducedMotion || prefs.lowSensory}
        className="w-52 h-52 sm:w-64 sm:h-64 shrink-0"
      />
      {onContinue && (
        <button
          type="button"
          tabIndex={visible ? 0 : -1}
          disabled={!visible}
          onClick={(e) => {
            e.stopPropagation();
            onContinue();
          }}
          className={`btn-pill bg-mint-active text-ink border-mint-active-b text-base sm:text-lg shadow-lg whitespace-nowrap -ml-4 sm:-ml-6 mb-4 sm:mb-6 ${
            visible ? 'pointer-events-auto' : 'pointer-events-none'
          }`}
        >
          <span>Continuar</span>
          <ForwardIcon />
        </button>
      )}
    </div>
  );
}
