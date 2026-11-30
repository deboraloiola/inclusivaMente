import React, { useState } from 'react';
import { useSensory } from '../../context/SensoryContext';
import { BackIcon, EyeIcon, VolumeIcon } from '../hud/AppIcons';

interface ActivityShellProps {
  prompt: string;
  round?: number;
  totalRounds?: number;
  hint?: string;
  onExit: () => void;
  children: React.ReactNode;
}

export function ActivityShell({
  prompt,
  hint,
  onExit,
  children
}: ActivityShellProps) {
  const { speak } = useSensory();
  const [showPrompt, setShowPrompt] = useState(false);

  return (
    <main className="relative min-h-screen w-full text-ink px-3 pt-3 pb-32 sm:px-4 sm:pt-4 sm:pb-40 flex flex-col justify-between gap-2 pointer-events-none">
      <div className="relative z-20 w-full max-w-5xl mx-auto space-y-2 pointer-events-auto">
        <header className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={onExit}
            className="btn-pill bg-cream text-ink border-soft-border shadow-sm !min-h-[2.5rem] !py-1 !px-3.5 text-sm"
          >
            <BackIcon />
            <span>Sair</span>
          </button>

          <button
            type="button"
            aria-expanded={showPrompt}
            onClick={() => setShowPrompt((v) => !v)}
            className="btn-pill bg-cream text-ink border-soft-border shadow-sm !min-h-[2.4rem] !py-1 !px-3 text-xs sm:text-sm"
          >
            <EyeIcon />
            <span>{showPrompt ? 'Ocultar enunciado' : 'Ver enunciado'}</span>
          </button>
        </header>

        {showPrompt && (
          <div className="card-tactile bg-cream px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 shadow-sm">
            <h1 className="text-base sm:text-lg font-extrabold m-0 max-w-[54ch]">{prompt}</h1>
            <button
              type="button"
              onClick={() => speak(prompt, true)}
              className="btn-pill bg-card text-ink border-soft-border !min-h-[2.25rem] !py-0.5 !px-3 text-xs sm:text-sm"
            >
              <VolumeIcon />
              <span>Ouvir enunciado</span>
            </button>
          </div>
        )}

        {hint && (
          <div
            role="status"
            aria-live="polite"
            className="card-tactile bg-yellow border-yellow-b px-3.5 py-1.5 text-sm font-bold text-ink max-w-[54ch] shadow-sm"
          >
            {hint}
          </div>
        )}
      </div>

      <div className="w-full max-w-5xl mx-auto flex-1 flex flex-col justify-end pointer-events-auto">
        {children}
      </div>
    </main>
  );
}
