import React, { useEffect, useState } from 'react';
import { useSensory } from '../../context/SensoryContext';
import { MascotSequence, type MascotAnimationName } from '../hud/MascotSequence';
import { BackIcon, ForwardIcon } from '../hud/AppIcons';
import { ThemeSelector } from '../settings/ThemeSelector';

const STEPS: Array<{
  step: number;
  title: string;
  description: string;
  highlightPill?: string;
  animation: MascotAnimationName;
  showThemePicker?: boolean;
}> = [
    {
      step: 1,
      title: 'Matemática no seu ritmo',
      description: 'Cada atividade é personalizável por aluno e o foco é aprender sem pressa.',
      highlightPill: 'Nada de cronômetros',
      animation: 'happy'
    },
    {
      step: 2,
      title: 'Repetir é aprender',
      description: 'Escolha a peça no painel, arraste para onde ela deve ficar. Repita.',
      animation: 'pointing'
    },
    {
      step: 3,
      title: 'Aprender sem medo de errar',
      description: 'O ensino sem erros previne a frustração da criança com as atividades.',
      animation: 'counting'
    },
    {
      step: 4,
      title: 'Escolha o estilo visual do aplicativo',
      description: 'Cada criança tem uma preferência visual. Selecione o tema mais confortável — você pode mudar depois no Modo Tutor.',
      animation: 'celebrating',
      showThemePicker: true
    }
  ];

const ONBOARDING_ANIMATIONS: MascotAnimationName[] = STEPS.map((item) => item.animation);

interface OnboardingViewProps {
  onFinish: () => void;
}

export function OnboardingView({ onFinish }: OnboardingViewProps) {
  const { prefs, updatePrefs } = useSensory();
  const [stepIndex, setStepIndex] = useState(0);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const current = STEPS[stepIndex];
  const isLast = stepIndex === STEPS.length - 1;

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

  const isAnimationPaused = prefersReducedMotion || prefs.lowSensory;

  const isCartoon = prefs.temaVisual === 'cartoon' && !prefs.highContrast;
  const isFlat = prefs.temaVisual === 'flat' && !prefs.highContrast;
  const isGradientGlow = prefs.temaVisual === 'gradient-glow' && !prefs.highContrast;
  const hasScenicBackdrop = isCartoon || isFlat || isGradientGlow;
  const containerWidthClass = current.showThemePicker ? 'max-w-5xl' : 'max-w-4xl';

  return (
    <main
      className={`relative z-10 min-h-[100dvh] w-full overflow-x-hidden flex flex-col justify-between px-4 py-4 sm:px-6 sm:py-7 ${
        isCartoon
          ? 'text-[#2D2A26]'
          : isFlat
            ? 'text-[#3D2B1F]'
            : isGradientGlow
              ? 'text-[#FFFFFF]'
              : 'text-[#FAF7F2]'
      }`}
      style={
        hasScenicBackdrop
          ? undefined
          : {
              background:
                'linear-gradient(180deg, var(--purple-onboard) 0%, var(--purple-onboard-deep) 100%)'
            }
      }
    >
      <header className={`w-full ${containerWidthClass} mx-auto shrink-0 flex items-center justify-between gap-3`}>
        <span
          className={`px-3 py-1 rounded-full text-xs sm:text-sm font-bold whitespace-nowrap ${
            isCartoon
              ? 'bg-[#FFFDF8]/90 text-[#2D2A26] border-2 border-[#3E3730]'
              : isFlat
                ? 'bg-[#FFFDF5] text-[#3D2B1F] shadow-[0_4px_0_#D6CCB8]'
                : isGradientGlow
                  ? 'bg-white/[0.12] text-[#FFE838] border border-[#CFC2E8]/35'
                  : 'bg-[#FAF7F2]/20'
          }`}
        >
          Passo {current.step} de {STEPS.length}
        </span>
        <button
          type="button"
          onClick={onFinish}
          className={
            isGradientGlow
              ? 'glow-top-btn !text-xs sm:!text-sm !px-3.5 sm:!px-4'
              : `btn-pill !min-h-[2.4rem] !py-1 !px-3.5 text-xs sm:text-sm ${
                  isCartoon
                    ? 'bg-[#F8EFE0] text-[#2D2A26] border-[#3E3730]'
                    : isFlat
                      ? 'bg-[#F4EDE0] text-[#3D2B1F]'
                      : 'bg-[#FAF7F2]/15 text-[#FAF7F2] border-[#FAF7F2]/40'
                }`
          }
        >
          Pular introdução
        </button>
      </header>

      <section
        className={`w-full ${containerWidthClass} mx-auto flex-1 flex flex-col justify-between gap-3 sm:gap-6 pt-4 sm:pt-7 pb-2 md:flex-none md:my-auto ${
          current.showThemePicker
            ? 'md:py-6'
            : 'md:grid md:grid-cols-[1fr_auto] md:items-center md:py-8'
        }`}
      >
        <div
          className={`text-left space-y-2.5 sm:space-y-4 flex-1 flex flex-col justify-center md:flex-none md:block ${
            current.showThemePicker ? 'md:-translate-y-5' : 'md:-translate-y-[100px]'
          }`}
        >
          <h1
            className={`text-[48px] md:text-[72px] font-extrabold leading-[1.08] m-0 ${
              isCartoon
                ? 'crayon-title text-[#2B2723]'
                : isFlat
                  ? 'text-[#3D2B1F]'
                  : isGradientGlow
                    ? 'font-display text-[#FFFFFF]'
                    : ''
            }`}
          >
            {current.title}
          </h1>
          <p
            className={`text-base sm:text-xl max-w-[54ch] m-0 ${
              isCartoon
                ? 'text-[#2D2A26]'
                : isFlat
                  ? 'text-[#6B5647] font-bold'
                  : isGradientGlow
                    ? 'text-[#CFC2E8] font-medium'
                    : 'text-[#FAF7F2]/90'
            }`}
          >
            {current.description}
          </p>
          {current.highlightPill && (
            <div>
              <span
                className={`inline-flex items-center rounded-full px-3.5 py-1 text-sm sm:text-lg font-extrabold ${
                  isGradientGlow
                    ? 'bg-[#F7B928] text-[#1D1033]'
                    : isCartoon
                      ? 'bg-[#FFE169] text-[#2D2A26] border-2 border-[#3E3730]'
                      : 'bg-amber text-[#3D2B1F]'
                }`}
              >
                {current.highlightPill}
              </span>
            </div>
          )}
        </div>

        {current.showThemePicker ? (
          <div className="w-full space-y-4 my-auto py-2">
            <ThemeSelector
              value={prefs.temaVisual}
              onChange={(temaVisual) => updatePrefs({ temaVisual })}
              variant="onboarding"
            />
          </div>
        ) : (
          <MascotSequence
            animation={current.animation}
            preloadAnimations={ONBOARDING_ANIMATIONS}
            paused={isAnimationPaused}
            className="w-[min(27rem,92vw)] h-[min(27rem,92vw)] max-h-[44dvh] sm:w-[26rem] sm:h-[26rem] sm:max-h-none md:w-96 md:h-96 self-end mt-auto -mr-10 -mb-6 pointer-events-none md:self-auto md:mt-0 md:mr-0 md:mb-0"
          />
        )}
      </section>

      <footer
        className={`relative z-20 w-full ${containerWidthClass} mx-auto shrink-0 flex flex-wrap items-center justify-between gap-3 pt-2 pb-[max(0.25rem,env(safe-area-inset-bottom))] ${
          current.showThemePicker ? 'sticky bottom-0' : ''
        }`}
      >
        <div className="flex gap-2" aria-hidden="true">
          {STEPS.map((item, idx) => (
            <span
              key={item.step}
              className={`h-2.5 sm:h-3 rounded-full transition-all ${
                idx === stepIndex
                  ? isGradientGlow
                    ? 'w-7 sm:w-8 bg-[#F7B928]'
                    : 'w-7 sm:w-8 bg-amber'
                  : isCartoon
                    ? 'w-2.5 sm:w-3 bg-[#2D2A26]/25'
                    : isFlat
                      ? 'w-2.5 sm:w-3 bg-[#3D2B1F]/25'
                      : isGradientGlow
                        ? 'w-2.5 sm:w-3 bg-[#CFC2E8]/35'
                        : 'w-2.5 sm:w-3 bg-[#FAF7F2]/35'
              }`}
            />
          ))}
        </div>

        <div className="flex items-center gap-2.5 sm:gap-3 ml-auto">
          {stepIndex > 0 && (
            <button
              type="button"
              onClick={() => setStepIndex((i) => i - 1)}
              className={
                isGradientGlow
                  ? 'glow-top-btn'
                  : isCartoon
                    ? 'btn-pill bg-[#F8EFE0] text-[#2D2A26] border-[#3E3730]'
                    : isFlat
                      ? 'btn-toy btn-sand'
                      : 'btn-pill bg-[#FAF7F2]/20 text-[#FAF7F2] border-[#FAF7F2]/40'
              }
            >
              <BackIcon />
              <span>Anterior</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              if (isLast) {
                onFinish();
              } else {
                setStepIndex((i) => i + 1);
              }
            }}
            className={
              isGradientGlow
                ? 'glow-cta-amber min-w-[8.5rem] sm:min-w-[10rem]'
                : 'btn-pill bg-amber text-ink border-amber-b min-w-[8.5rem] sm:min-w-[10rem]'
            }
          >
            <span>{isLast ? 'Começar agora' : 'Próximo'}</span>
            <ForwardIcon />
          </button>
        </div>
      </footer>
    </main>
  );
}
