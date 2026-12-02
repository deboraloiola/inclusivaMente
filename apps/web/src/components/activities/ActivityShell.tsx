import React, { useEffect, useState } from 'react';
import { useSensory } from '../../context/SensoryContext';
import { isTtsSupported, speakText, stopSpeech } from '../../lib/tts';
import { BackIcon, EyeIcon, VolumeIcon } from '../hud/AppIcons';

interface ActivityShellProps {
  prompt: string;
  moduleStep?: number;
  moduleTotalSteps?: number;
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
  moduleStep,
  moduleTotalSteps,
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
          <div className="card-tactile bg-cream px-5 py-3.5 space-y-2.5 shadow-sm">
            <h1 className="text-2xl sm:text-[1.75rem] font-extrabold leading-snug m-0 max-w-[54ch]">
              {prompt}
            </h1>
            <div className="flex items-center gap-3">
              {typeof moduleStep === 'number' && typeof moduleTotalSteps === 'number' && moduleTotalSteps > 0 && (
                <div
                  role="progressbar"
                  aria-label="Progresso do módulo"
                  aria-valuemin={0}
                  aria-valuemax={moduleTotalSteps}
                  aria-valuenow={Math.min(moduleTotalSteps, Math.max(0, moduleStep))}
                  className="flex-1 h-4 sm:h-[1.125rem] rounded-full bg-[#E3E0D8] p-1 overflow-hidden"
                >
                  <div
                    className="h-full rounded-full bg-mint-active transition-all duration-300 ease-out"
                    style={{
                      width: `${Math.min(100, Math.max(0, (moduleStep / moduleTotalSteps) * 100))}%`
                    }}
                  />
                </div>
              )}
              {ttsSupported && (
                <button
                  type="button"
                  onClick={() =>
                    speakText(prompt, {
                      volume: prefs.volVoz > 0 ? prefs.volVoz : 85,
                      ritmo
                    })
                  }
                  className="btn-pill bg-card text-ink border-soft-border !min-h-[2.4rem] !py-1 !px-3.5 text-sm sm:text-base shrink-0"
                  aria-label="Ouvir enunciado"
                >
                  <VolumeIcon />
                  <span>Ouvir</span>
                </button>
              )}
            </div>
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
