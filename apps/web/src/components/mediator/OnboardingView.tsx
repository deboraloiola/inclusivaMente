import React, { useEffect, useState } from 'react';
import { useSensory } from '../../context/SensoryContext';
import { MascotSequence, type MascotAnimationName } from '../hud/MascotSequence';

const STEPS: Array<{
  step: number;
  title: string;
  description: string;
  animation: MascotAnimationName;
}> = [
  {
    step: 1,
    title: 'Matemática no seu ritmo',
    description: 'Cada atividade mostra uma coisa por vez, sem pressa e sem cronômetros.',
    animation: 'happy'
  },
  {
    step: 2,
    title: 'Toque para selecionar e confirmar',
    description: 'Escolha a peça no painel de baixo e toque onde ela deve ficar.',
    animation: 'pointing'
  },
  {
    step: 3,
    title: 'Aprender sem medo de errar',
    description: 'Se precisar tentar de novo, o aplicativo ajuda com dicas visuais calmas.',
    animation: 'counting'
  },
  {
    step: 4,
    title: 'Conforto para cada criança',
    description: 'Você pode ativar Low-Sensory, Alto Contraste ou fonte OpenDyslexic quando quiser.',
    animation: 'celebrating'
  }
];

interface OnboardingViewProps {
  onFinish: () => void;
}

export function OnboardingView({ onFinish }: OnboardingViewProps) {
  const { prefs } = useSensory();
  const [stepIndex, setStepIndex] = useState(0);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [userPausedOverride, setUserPausedOverride] = useState<boolean | null>(null);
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

  const isAnimationPaused =
    userPausedOverride !== null ? userPausedOverride : prefersReducedMotion || prefs.lowSensory;

  return (
    <main
      className="min-h-screen w-full flex flex-col justify-between px-6 py-8 text-[#FAF7F2]"
      style={{
        background: 'linear-gradient(180deg, var(--purple-onboard) 0%, var(--purple-onboard-deep) 100%)'
      }}
    >
      <header className="w-full max-w-4xl mx-auto flex items-center justify-between gap-4">
        <span className="px-3 py-1 rounded-full bg-[#FAF7F2]/20 text-sm font-bold">
          Passo {current.step} de {STEPS.length}
        </span>
        <button
          type="button"
          onClick={onFinish}
          className="btn-pill bg-[#FAF7F2]/15 text-[#FAF7F2] border-[#FAF7F2]/40"
        >
          Pular introdução
        </button>
      </header>

      <section className="w-full max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-[1fr_auto] items-center gap-6 my-auto py-8">
        <div className="text-left space-y-4">
          <h1 className="text-3xl sm:text-4xl font-extrabold leading-tight m-0">
            {current.title}
          </h1>
          <p className="text-lg sm:text-xl text-[#FAF7F2]/90 max-w-[54ch] m-0">
            {current.description}
          </p>
        </div>
        <div className="flex flex-col items-center gap-3 mx-auto">
          <MascotSequence
            animation={current.animation}
            paused={isAnimationPaused}
            className="w-40 h-40 sm:w-48 sm:h-48"
          />
          <button
            type="button"
            onClick={() => setUserPausedOverride(!isAnimationPaused)}
            aria-pressed={isAnimationPaused}
            className="btn-pill bg-[#FAF7F2]/15 text-[#FAF7F2] border-[#FAF7F2]/40 text-sm"
          >
            {isAnimationPaused ? 'Reproduzir animação' : 'Pausar animação'}
          </button>
        </div>
      </section>

      <footer className="w-full max-w-4xl mx-auto flex flex-wrap items-center justify-between gap-4">
        <div className="flex gap-2" aria-hidden="true">
          {STEPS.map((item, idx) => (
            <span
              key={item.step}
              className={`h-3 rounded-full transition-all ${
                idx === stepIndex ? 'w-8 bg-amber' : 'w-3 bg-[#FAF7F2]/35'
              }`}
            />
          ))}
        </div>

        <div className="flex gap-3">
          {stepIndex > 0 && (
            <button
              type="button"
              onClick={() => setStepIndex((i) => i - 1)}
              className="btn-pill bg-[#FAF7F2]/20 text-[#FAF7F2] border-[#FAF7F2]/40"
            >
              ← Anterior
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
            className="btn-pill bg-amber text-ink border-amber-b min-w-[10rem]"
          >
            {isLast ? 'Começar agora →' : 'Próximo →'}
          </button>
        </div>
      </footer>
    </main>
  );
}
