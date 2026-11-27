import React, { useEffect } from 'react';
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

  useEffect(() => {
    speak(prompt);
  }, [prompt, speak]);

  return (
    <main className="min-h-screen bg-studio text-ink px-4 py-4 flex flex-col justify-between gap-4">
      <header className="w-full max-w-5xl mx-auto flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onExit}
          className="btn-pill bg-cream text-ink border-soft-border"
        >
          ← Sair
        </button>

        <div className="flex items-center gap-2" aria-label={`Progresso: ${round + 1} de ${totalRounds}`}>
          {Array.from({ length: totalRounds }).map((_, idx) => {
            const done = idx < round;
            const current = idx === round;
            return (
              <span
                key={idx}
                className={`h-3.5 rounded-full border-2 transition-all ${
                  done
                    ? 'w-7 bg-mint-active border-mint-active-b'
                    : current
                    ? 'w-9 bg-amber border-amber-b'
                    : 'w-5 bg-card border-soft-border'
                }`}
              />
            );
          })}
          <span className="ml-1 font-extrabold text-sm text-ink">
            {round + 1} de {totalRounds}
          </span>
        </div>
      </header>

      <section className="w-full max-w-5xl mx-auto flex-1 flex flex-col justify-between gap-4">
        <div className="card-tactile px-5 py-3 flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-xl sm:text-2xl font-extrabold m-0 max-w-[58ch]">{prompt}</h1>
          <button
            type="button"
            onClick={() => speak(prompt, true)}
            className="btn-pill bg-card text-ink border-soft-border !min-h-[2.5rem]"
          >
            Ouvir enunciado
          </button>
        </div>

        {hint && (
          <div
            role="status"
            aria-live="polite"
            className="card-tactile bg-yellow/45 border-yellow-b px-4 py-2.5 font-bold text-ink max-w-[58ch]"
          >
            {hint}
          </div>
        )}

        <div className="flex-1 flex flex-col justify-between gap-4">{children}</div>
      </section>
    </main>
  );
}
