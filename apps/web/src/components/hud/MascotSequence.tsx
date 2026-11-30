import React, { useEffect, useMemo, useState } from 'react';

export type MascotAnimationName = 'happy' | 'pointing' | 'counting' | 'celebrating';

const MASCOT_SEQUENCE_CONFIG: Record<
  MascotAnimationName,
  { folder: string; prefix: string; frameCount: number }
> = {
  happy: { folder: 'happy', prefix: 'Happy', frameCount: 8 },
  pointing: { folder: 'pointing', prefix: 'Pointing', frameCount: 8 },
  counting: { folder: 'counting', prefix: 'Counting', frameCount: 8 },
  celebrating: { folder: 'celebrating', prefix: 'Celebrating', frameCount: 8 }
};

interface MascotSequenceProps {
  animation: MascotAnimationName;
  preloadAnimations?: MascotAnimationName[];
  paused?: boolean;
  frameDurationMs?: number;
  className?: string;
}

export function MascotSequence({
  animation,
  preloadAnimations,
  paused = false,
  frameDurationMs = 140,
  className = 'w-40 h-40 sm:w-48 sm:h-48'
}: MascotSequenceProps) {
  const [prevAnimation, setPrevAnimation] = useState(animation);
  const [frameIndex, setFrameIndex] = useState(0);
  const [isDocumentHidden, setIsDocumentHidden] = useState(false);

  if (prevAnimation !== animation) {
    setPrevAnimation(animation);
    setFrameIndex(0);
  }

  const animationsToRender = useMemo(() => {
    const list = preloadAnimations?.length ? preloadAnimations : [animation];
    return list.includes(animation) ? list : [...list, animation];
  }, [animation, preloadAnimations]);

  const activeFrameCount = MASCOT_SEQUENCE_CONFIG[animation].frameCount;

  const allFrames = useMemo(() => {
    return animationsToRender.flatMap((name) => {
      const config = MASCOT_SEQUENCE_CONFIG[name];
      return Array.from({ length: config.frameCount }, (_, index) => ({
        name,
        index,
        src: `/mascot/${config.folder}/${config.prefix}_${index}.png`
      }));
    });
  }, [animationsToRender]);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const handleVisibilityChange = () => {
      setIsDocumentHidden(document.visibilityState === 'hidden');
    };
    handleVisibilityChange();
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  useEffect(() => {
    if (paused || isDocumentHidden || activeFrameCount <= 1) return;
    const timerId = window.setInterval(() => {
      setFrameIndex((current) => (current + 1) % activeFrameCount);
    }, frameDurationMs);
    return () => {
      window.clearInterval(timerId);
    };
  }, [paused, isDocumentHidden, activeFrameCount, frameDurationMs]);

  return (
    <div
      aria-hidden="true"
      className={`relative mx-auto select-none ${className}`}
    >
      {allFrames.map((frame) => {
        const isActive = frame.name === animation && frame.index === frameIndex;
        return (
          <img
            key={frame.src}
            src={frame.src}
            alt=""
            draggable={false}
            decoding="sync"
            loading="eager"
            className={`absolute inset-0 h-full w-full object-contain pointer-events-none ${
              isActive ? 'opacity-100' : 'opacity-0'
            }`}
          />
        );
      })}
    </div>
  );
}
