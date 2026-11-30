import React, { useEffect, useState } from 'react';
import { useSensory } from '../../context/SensoryContext';
import { MascotSequence } from './MascotSequence';

interface CelebrationBunnyPeekProps {
  visible: boolean;
}

export function CelebrationBunnyPeek({ visible }: CelebrationBunnyPeekProps) {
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
      className={`pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 z-0 transition-all duration-500 ease-out ${
        visible ? '-translate-y-[64%] opacity-100' : 'translate-y-6 opacity-0'
      }`}
    >
      <MascotSequence
        animation="celebrating"
        paused={!visible || prefersReducedMotion || prefs.lowSensory}
        className="w-36 h-36 sm:w-44 sm:h-44"
      />
    </div>
  );
}
