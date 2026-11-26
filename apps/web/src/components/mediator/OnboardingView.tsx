import React, { useState } from 'react';

const STEPS = [
  {
    step: 1,
    title: 'Matemática no seu ritmo',
    description: 'Cada atividade mostra uma coisa por vez, sem pressa e sem cronômetros.',
    illustration: '/illustrations/Happy.svg'
  },
  {
    step: 2,
    title: 'Toque para selecionar e confirmar',
    description: 'Escolha a peça no painel de baixo e toque onde ela deve ficar.',
    illustration: '/illustrations/Pointing.svg'
  },
  {
    step: 3,
    title: 'Aprender sem medo de errar',
    description: 'Se precisar tentar de novo, o aplicativo ajuda com dicas visuais calmas.',
    illustration: '/illustrations/Counting.svg'
  },
  {
    step: 4,
    title: 'Conforto para cada criança',
    description: 'Você pode ativar Low-Sensory, Alto Contraste ou fonte OpenDyslexic quando quiser.',
    illustration: '/illustrations/Celebrate.svg'
  }
];

interface OnboardingViewProps {
  onFinish: () => void;
}

export function OnboardingView({ onFinish }: OnboardingViewProps) {
  const [stepIndex, setStepIndex] = useState(0);
  const current = STEPS[stepIndex];
  const isLast = stepIndex === STEPS.length - 1;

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
        <img
          src={current.illustration}
          alt=""
          aria-hidden="true"
          className="w-40 h-40 sm:w-48 sm:h-48 object-contain mx-auto select-none"
        />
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
