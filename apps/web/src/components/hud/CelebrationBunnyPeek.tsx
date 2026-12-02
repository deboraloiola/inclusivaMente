import React, { useEffect, useRef, useState } from 'react';
import { useSensory } from '../../context/SensoryContext';
import { playUiSound } from '../../lib/uiSounds';
import { ForwardIcon } from './AppIcons';
import { MascotSequence } from './MascotSequence';

interface CelebrationBunnyPeekProps {
  visible: boolean;
  onContinue?: () => void;
}

export function CelebrationBunnyPeek({ visible, onContinue }: CelebrationBunnyPeekProps) {
  const { prefs } = useSensory();
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const wasVisibleRef = useRef(false);

  useEffect(() => {
    if (visible && !wasVisibleRef.current) {
      playUiSound('roundSuccess');
    }
    wasVisibleRef.current = visible;
  }, [visible]);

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
      className={`pointer-events-none absolute bottom-full left-1/2 -translate-x-1/2 -mb-8 sm:-mb-10 z-0 flex items-center gap-2 sm:gap-4 ${
        visible ? 'visible opacity-100' : 'invisible opacity-0'
      }`}
    >
      <div className={visible ? 'bunny-hop-in' : 'translate-y-[58%]'}>
        <MascotSequence
          animation="celebrating"
          paused={!visible || prefersReducedMotion || prefs.lowSensory}
          className="w-52 h-52 sm:w-64 sm:h-64 shrink-0"
        />
      </div>
      {visible && onContinue && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onContinue();
          }}
          className="btn-pill btn-cta-action cta-reveal-in pointer-events-auto bg-mint-active text-ink border-mint-active-b whitespace-nowrap -ml-4 sm:-ml-6 mb-8 sm:mb-10"
        >
          <span>Continuar</span>
          <ForwardIcon className="w-6 h-6 shrink-0" strokeWidth={3.2} />
        </button>
      )}
    </div>
  );
}
