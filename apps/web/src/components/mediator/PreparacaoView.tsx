import React, { useEffect, useState } from 'react';
import type { ModoSensorialVisual, ModuloCatalogo } from '@inclusivamente/shared';
import { BackIcon, CheckIcon, ForwardIcon } from '../hud/AppIcons';

interface PreparacaoViewProps {
  modulo: ModuloCatalogo;
  onBack: () => void;
  onStartActivity: (config: {
    faseId: string;
    subetapa: string;
    modoVisual: ModoSensorialVisual;
  }) => void;
}

type PrepStep = 'fase' | 'subetapa' | 'modo';

const PHASES_WITH_3D_AR = new Set([
  'seriacao-cilindros',
  'dourado-exploracao',
  'cachorros-casinha',
  'decimal-dourado',
  'decimal-abaco',
  'decimal-cilindros',
  'geometria-planificacao',
  'geometria-faces'
]);

const MODOS: { id: ModoSensorialVisual; titulo: string; descricao: string }[] = [
  {
    id: 'mesa-3d',
    titulo: 'Modo Mesa 3D (Base Universal)',
    descricao: 'Cena 3D sobre mesa virtual calma, sem câmera.'
  },
  {
    id: 'webar',
    titulo: 'Modo WebAR Portátil',
    descricao: 'Projeção local na mesa física com fallback automático para Mesa 3D.'
  },
  {
    id: 'vr-box',
    titulo: 'Modo Binóculo VR (Opcional)',
    descricao: 'Uso breve (3 a 5 min), sem alça na cabeça e cenário estacionário.'
  }
];

export function PreparacaoView({ modulo, onBack, onStartActivity }: PreparacaoViewProps) {
  const [faseId, setFaseId] = useState(modulo.fases[0]?.id ?? '');
  const activeFase = modulo.fases.find((f) => f.id === faseId) ?? modulo.fases[0];
  const hasSubetapas = Boolean(activeFase?.subetapas && activeFase.subetapas.length > 0);
  const supports3dAr = PHASES_WITH_3D_AR.has(activeFase?.id ?? '');

  const [subetapa, setSubetapa] = useState(activeFase?.subetapas?.[0] ?? '');
  const [modoVisual, setModoVisual] = useState<ModoSensorialVisual>('mesa-3d');
  const [vrAceito, setVrAceito] = useState(false);
  const [arSupported, setArSupported] = useState<boolean>(false);

  useEffect(() => {
    let cancelled = false;
    async function checkAr() {
      if (typeof navigator === 'undefined' || !('xr' in navigator) || !navigator.xr) {
        if (!cancelled) setArSupported(false);
        return;
      }
      try {
        const supported = await navigator.xr.isSessionSupported('immersive-ar');
        if (!cancelled) setArSupported(supported);
      } catch {
        if (!cancelled) setArSupported(false);
      }
    }
    void checkAr();
    return () => {
      cancelled = true;
    };
  }, []);

  const [step, setStep] = useState<PrepStep>(
    modulo.fases.length > 1 ? 'fase' : hasSubetapas ? 'subetapa' : 'modo'
  );

  const orderedSteps: PrepStep[] = [];
  if (modulo.fases.length > 1) orderedSteps.push('fase');
  if (hasSubetapas) orderedSteps.push('subetapa');
  if (supports3dAr) orderedSteps.push('modo');
  const currentStepNumber = Math.max(1, orderedSteps.indexOf(step) + 1);
  const totalSteps = Math.max(1, orderedSteps.length);

  function handleBackStep() {
    if (step === 'modo') {
      if (hasSubetapas) {
        setStep('subetapa');
        return;
      }
      if (modulo.fases.length > 1) {
        setStep('fase');
        return;
      }
    }
    if (step === 'subetapa' && modulo.fases.length > 1) {
      setStep('fase');
      return;
    }
    onBack();
  }

  return (
    <main className="min-h-screen bg-studio text-ink px-5 py-8 flex flex-col items-center justify-center">
      <div className="w-full max-w-2xl space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={handleBackStep}
            className="btn-pill bg-cream text-ink border-soft-border"
          >
            <BackIcon />
            <span>Voltar</span>
          </button>

          <div className="flex flex-wrap items-center gap-2">
            {totalSteps > 1 && (
              <span className="px-3.5 py-1 rounded-full bg-card border-2 border-soft-border text-sm font-extrabold">
                Passo {currentStepNumber} de {totalSteps}
              </span>
            )}
            <span className="px-3.5 py-1 rounded-full bg-cream border-2 border-soft-border text-sm font-extrabold">
              {modulo.titulo}
            </span>
          </div>
        </header>

        {step === 'fase' && (
          <section className="card-tactile p-6 space-y-5">
            <div>
              <h1 className="text-2xl font-extrabold m-0">Escolha a fase da atividade</h1>
              <p className="text-sm text-ink-muted m-0 mt-1">
                Toque na opção desejada para marcá-la e avance.
              </p>
            </div>

            <div className="space-y-3">
              {modulo.fases.map((fase) => {
                const isSelected = faseId === fase.id;
                return (
                  <button
                    key={fase.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => {
                      setFaseId(fase.id);
                      setSubetapa(fase.subetapas?.[0] ?? '');
                      if (!PHASES_WITH_3D_AR.has(fase.id)) {
                        setModoVisual('mesa-3d');
                      }
                    }}
                    className={`card-tactile w-full p-4 text-left cursor-pointer flex items-center justify-between gap-3 transition-colors ${
                      isSelected
                        ? 'bg-mint border-mint-active-b ring-2 ring-mint-active-b'
                        : 'bg-card border-soft-border'
                    }`}
                  >
                    <div>
                      <div className="font-extrabold text-lg">{fase.titulo}</div>
                      <div className="text-sm text-ink-muted font-semibold">{fase.descricao}</div>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-extrabold shrink-0 border ${
                        isSelected
                          ? 'bg-mint-active text-ink border-mint-active-b'
                          : 'bg-cream text-ink-muted border-soft-border'
                      }`}
                    >
                      {isSelected ? (
                        <>
                          <CheckIcon className="w-3.5 h-3.5 shrink-0" />
                          <span>Selecionada</span>
                        </>
                      ) : (
                        'Selecionar'
                      )}
                    </span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => {
                if (hasSubetapas) {
                  setStep('subetapa');
                } else if (supports3dAr) {
                  setStep('modo');
                } else {
                  onStartActivity({ faseId, subetapa: '', modoVisual: 'mesa-3d' });
                }
              }}
              className="btn-pill w-full bg-mint-active text-ink border-mint-active-b text-base"
            >
              {hasSubetapas || supports3dAr ? 'Continuar →' : 'Iniciar atividade →'}
            </button>
          </section>
        )}

        {step === 'subetapa' && activeFase?.subetapas && (
          <section className="card-tactile p-6 space-y-5">
            <div>
              <h1 className="text-2xl font-extrabold m-0">Escolha a subetapa</h1>
              <p className="text-sm text-ink-muted m-0 mt-1">
                Fase selecionada: {activeFase.titulo}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {activeFase.subetapas.map((item) => {
                const isSelected = subetapa === item;
                return (
                  <button
                    key={item}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => setSubetapa(item)}
                    className={`card-tactile p-4 text-left cursor-pointer flex items-center justify-between gap-2 min-h-[4rem] transition-colors ${
                      isSelected
                        ? 'bg-mint border-mint-active-b ring-2 ring-mint-active-b'
                        : 'bg-card border-soft-border'
                    }`}
                  >
                    <span className="font-extrabold text-base">{item}</span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-xs font-extrabold border ${
                        isSelected
                          ? 'bg-mint-active text-ink border-mint-active-b'
                          : 'bg-cream text-ink-muted border-soft-border'
                      }`}
                    >
                      {isSelected ? 'Ativa ✓' : 'Escolher'}
                    </span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => {
                if (supports3dAr) {
                  setStep('modo');
                } else {
                  onStartActivity({ faseId, subetapa, modoVisual: 'mesa-3d' });
                }
              }}
              className="btn-pill w-full bg-mint-active text-ink border-mint-active-b text-base"
            >
              {supports3dAr ? 'Continuar →' : 'Iniciar atividade →'}
            </button>
          </section>
        )}

        {step === 'modo' && supports3dAr && (
          <section className="card-tactile p-6 space-y-5">
            <div>
              <h1 className="text-2xl font-extrabold m-0">Escolha o conforto visual</h1>
              <p className="text-sm text-ink-muted m-0 mt-1">
                {activeFase?.titulo}
                {subetapa ? ` · ${subetapa}` : ''}
              </p>
            </div>

            <div className="space-y-3">
              {MODOS.map((modo) => {
                const isArUnavailable = modo.id === 'webar' && !arSupported;
                const isSelected = modoVisual === modo.id;
                return (
                  <button
                    key={modo.id}
                    type="button"
                    disabled={isArUnavailable}
                    aria-pressed={isSelected}
                    onClick={() => setModoVisual(modo.id)}
                    className={`card-tactile w-full p-4 text-left flex items-center justify-between gap-3 transition-colors ${
                      isArUnavailable
                        ? 'bg-card/60 border-soft-border opacity-60 cursor-not-allowed'
                        : isSelected
                        ? 'bg-mint border-mint-active-b ring-2 ring-mint-active-b cursor-pointer'
                        : 'bg-card border-soft-border cursor-pointer'
                    }`}
                  >
                    <div>
                      <div className="font-extrabold text-base">{modo.titulo}</div>
                      <div className="text-sm text-ink-muted font-semibold">
                        {isArUnavailable
                          ? 'WebAR indisponível neste navegador/aparelho. Usando Modo Mesa 3D.'
                          : modo.descricao}
                      </div>
                    </div>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-extrabold shrink-0 border ${
                        isSelected
                          ? 'bg-mint-active text-ink border-mint-active-b'
                          : 'bg-cream text-ink-muted border-soft-border'
                      }`}
                    >
                      {isArUnavailable ? 'Indisponível' : isSelected ? 'Selecionado ✓' : 'Selecionar'}
                    </span>
                  </button>
                );
              })}
            </div>

            {modoVisual === 'vr-box' && (
              <label className="flex items-start gap-3 p-4 rounded-xl bg-yellow border-2 border-yellow-b cursor-pointer">
                <input
                  type="checkbox"
                  checked={vrAceito}
                  onChange={(e) => setVrAceito(e.target.checked)}
                  className="mt-1 w-5 h-5 shrink-0"
                />
                <div className="space-y-1.5 text-sm font-bold text-ink">
                  <div>Protocolo de Aceitação VR (obrigatório):</div>
                  <ul className="m-0 pl-4 space-y-1 font-semibold">
                    <li>Confirmei ausência de desconforto sensorial.</li>
                    <li>O adulto acompanhará a criança durante o uso breve (3 a 5 min).</li>
                    <li>O visor será usado sem prender alça na cabeça.</li>
                  </ul>
                </div>
              </label>
            )}

            <button
              type="button"
              disabled={modoVisual === 'vr-box' && !vrAceito}
              onClick={() => onStartActivity({ faseId, subetapa, modoVisual })}
              className="btn-pill w-full bg-mint-active text-ink border-mint-active-b text-base disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <span>Iniciar atividade</span>
              <ForwardIcon />
            </button>
          </section>
        )}
      </div>
    </main>
  );
}
