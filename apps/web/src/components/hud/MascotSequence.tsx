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
  paused?: boolean;
  frameDurationMs?: number;
  className?: string;
}

export function MascotSequence({
  animation,
  paused = false,
  frameDurationMs = 140,
  className = 'w-40 h-40 sm:w-48 sm:h-48'
}: MascotSequenceProps) {
  const [frameIndex, setFrameIndex] = useState(0);
  const [isDocumentHidden, setIsDocumentHidden] = useState(false);

  const frames = useMemo(() => {
    const config = MASCOT_SEQUENCE_CONFIG[animation];
    return Array.from(
      { length: config.frameCount },
      (_, index) => `/mascot/${config.folder}/${config.prefix}_${index}.png`
    );
  }, [animation]);

  useEffect(() => {
    setFrameIndex(0);
  }, [animation]);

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
    if (paused || isDocumentHidden || frames.length <= 1) return;
    const timerId = window.setInterval(() => {
      setFrameIndex((current) => (current + 1) % frames.length);
    }, frameDurationMs);
    return () => {
      window.clearInterval(timerId);
    };
  }, [paused, isDocumentHidden, frames.length, frameDurationMs]);

  return (
    <div
      aria-hidden="true"
      className={`relative mx-auto select-none ${className}`}
    >
      {frames.map((src, index) => (
        <img
          key={src}
          src={src}
          alt=""
          draggable={false}
          decoding="async"
          loading="eager"
          className={`absolute inset-0 h-full w-full object-contain pointer-events-none ${
            index === frameIndex ? 'opacity-100' : 'opacity-0'
          }`}
        />
      ))}
    </div>
  );
}
