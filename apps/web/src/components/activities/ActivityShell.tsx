import React from 'react';
import { useSensory } from '../../context/SensoryContext';

interface ActivityShellProps {
  prompt: string;
  round: number;
  totalRounds?: number;
  hint?: string;
  onExit: () => void;
  children: React.ReactNode;
}

export function ActivityShell({
  prompt,
  round,
  totalRounds = 3,
  hint,
  onExit,
  children
}: ActivityShellProps) {
  const { speak } = useSensory();

  return (
    <main className="relative min-h-screen w-full text-ink px-3 pt-2.5 pb-32 sm:px-4 sm:pt-4 sm:pb-40 flex flex-col justify-between gap-2 pointer-events-none">
      <div className="relative z-20 w-full max-w-5xl mx-auto space-y-2 pointer-events-auto">
        <header className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={onExit}
            className="btn-pill bg-cream/95 text-ink border-soft-border shadow-sm !min-h-[2.4rem] !py-1 !px-3 text-sm"
          >
            ← Sair
          </button>

          <div
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-cream/95 border-2 border-soft-border shadow-sm"
            aria-label={`Progresso: ${round + 1} de ${totalRounds}`}
          >
            {Array.from({ length: totalRounds }).map((_, idx) => {
              const done = idx < round;
              const current = idx === round;
              return (
                <span
                  key={idx}
                  className={`h-2.5 rounded-full border-2 transition-all ${
                    done
                      ? 'w-5 bg-mint-active border-mint-active-b'
                      : current
                      ? 'w-7 bg-amber border-amber-b'
                      : 'w-3.5 bg-card border-soft-border'
                  }`}
                />
              );
            })}
            <span className="ml-1 font-extrabold text-xs sm:text-sm text-ink">
              {round + 1} de {totalRounds}
            </span>
          </div>
        </header>

        <div className="card-tactile bg-cream/90 px-3.5 py-2 sm:px-5 sm:py-2.5 flex flex-wrap items-center justify-between gap-2 shadow-sm">
          <h1 className="text-base sm:text-xl font-extrabold m-0 max-w-[54ch]">{prompt}</h1>
          <button
            type="button"
            onClick={() => speak(prompt, true)}
            className="btn-pill bg-card text-ink border-soft-border !min-h-[2.25rem] !py-0.5 !px-3 text-xs sm:text-sm"
          >
            Ouvir enunciado
          </button>
        </div>

        {hint && (
          <div
            role="status"
            aria-live="polite"
            className="card-tactile bg-yellow/90 border-yellow-b px-3.5 py-1.5 text-sm font-bold text-ink max-w-[54ch] shadow-sm"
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
