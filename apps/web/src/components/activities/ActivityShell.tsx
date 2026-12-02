import React, { useEffect, useState } from 'react';
import { useSensory } from '../../context/SensoryContext';
import { isTtsSupported, speakText, stopSpeech } from '../../lib/tts';
import { BackIcon, EyeIcon, VolumeIcon } from '../hud/AppIcons';

interface ActivityShellProps {
  prompt: string;
  round?: number;
  totalRounds?: number;
  hint?: string;
  ritmo?: 'padrao' | 'lento';
  transitionKey?: string;
  onExit: () => void;
  children: React.ReactNode;
}

export function ActivityShell({
  prompt,
  ritmo = 'padrao',
  transitionKey,
  onExit,
  children
}: ActivityShellProps) {
  const { prefs } = useSensory();
  const [showPrompt, setShowPrompt] = useState(prefs.enunciadoAbertoPorPadrao);
  const [ttsSupported, setTtsSupported] = useState(false);

  useEffect(() => {
    setTtsSupported(isTtsSupported());
  }, []);

  useEffect(() => {
    setShowPrompt(prefs.enunciadoAbertoPorPadrao);
  }, [prefs.enunciadoAbertoPorPadrao]);

  useEffect(() => {
    if (!prefs.ttsAtivo || !prompt.trim()) return;
    speakText(prompt, { volume: prefs.volVoz, ritmo });
    return () => {
      stopSpeech();
    };
  }, [prefs.ttsAtivo, prefs.volVoz, prompt, ritmo]);

  useEffect(() => {
    return () => {
      stopSpeech();
    };
  }, []);

  return (
    <main className="relative min-h-screen w-full text-ink px-3 pt-3 pb-36 sm:px-4 sm:pt-4 sm:pb-44 md:pb-48 flex flex-col justify-between gap-2 pointer-events-none">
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
          <div className="card-tactile bg-cream px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 shadow-sm">
            <h1 className="text-xl sm:text-2xl font-extrabold leading-snug m-0 max-w-[54ch]">
              {prompt}
            </h1>
            {ttsSupported && (
              <button
                type="button"
                onClick={() =>
                  speakText(prompt, {
                    volume: prefs.volVoz > 0 ? prefs.volVoz : 85,
                    ritmo
                  })
                }
                className="btn-pill bg-card text-ink border-soft-border !min-h-[2.4rem] !py-1 !px-3 text-xs sm:text-sm shrink-0"
                aria-label="Ouvir enunciado"
              >
                <VolumeIcon />
                <span>Ouvir</span>
              </button>
            )}
          </div>
        )}
      </div>

      <div
        key={transitionKey}
        className={`w-full max-w-5xl mx-auto flex-1 flex flex-col justify-end pointer-events-auto${transitionKey ? ' phase-fade-in' : ''}`}
      >
        {children}
      </div>
    </main>
  );
}
