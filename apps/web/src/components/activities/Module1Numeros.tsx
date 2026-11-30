import React, { useEffect, useRef, useState } from 'react';
import { BottomHud, type HudSlotItem } from '../hud/BottomHud';

interface Module1NumerosProps {
  faseId: string;
  round: number;
  onHint: (msg: string) => void;
  onRoundComplete: () => void;
}

type RepresentationKind = 'numeral' | 'palavra' | 'pauzinhos' | 'bolinhas';

interface WindowPaneConfig {
  kind: RepresentationKind;
  label: string;
  ariaName: string;
}

const TARGETS = [2, 3, 5];

const WORDS: Record<number, string> = {
  1: 'um',
  2: 'dois',
  3: 'três',
  4: 'quatro',
  5: 'cinco'
};

const COMBINACOES_PANES: WindowPaneConfig[] = [
  { kind: 'numeral', label: 'número', ariaName: 'algarismo' },
  { kind: 'palavra', label: 'palavra', ariaName: 'palavra escrita' },
  { kind: 'pauzinhos', label: 'pauzinhos', ariaName: 'pauzinhos' },
  { kind: 'bolinhas', label: 'bolinhas', ariaName: 'bolinhas' }
];

const COMBINACOES_HUD_ORDER: RepresentationKind[] = [
  'numeral',
  'bolinhas',
  'palavra',
  'pauzinhos'
];

const BOLINHAS_PANES: WindowPaneConfig[] = [
  { kind: 'numeral', label: 'número', ariaName: 'algarismo' },
  { kind: 'bolinhas', label: 'bolinhas', ariaName: 'bolinhas' }
];

const BOLINHAS_HUD_ORDER: RepresentationKind[] = ['bolinhas', 'numeral'];

function RepresentationVisual({
  kind,
  value,
  variant
}: {
  kind: RepresentationKind;
  value: number;
  variant: 'header' | 'slot' | 'hud';
}) {
  if (kind === 'numeral') {
    const sizeClass =
      variant === 'header'
        ? 'text-4xl sm:text-5xl'
        : variant === 'slot'
          ? 'text-3xl sm:text-4xl'
          : 'text-2xl sm:text-3xl';
    return (
      <span className={`${sizeClass} font-extrabold text-ink leading-none select-none`}>
        {value}
      </span>
    );
  }

  if (kind === 'palavra') {
    const sizeClass =
      variant === 'header'
        ? 'text-2xl sm:text-3xl'
        : variant === 'slot'
          ? 'text-xl sm:text-2xl'
          : 'text-base sm:text-lg';
    return (
      <span className={`${sizeClass} font-extrabold text-ink leading-none select-none`}>
        {WORDS[value]}
      </span>
    );
  }

  if (kind === 'pauzinhos') {
    const barClass =
      variant === 'header'
        ? 'w-2.5 h-10 sm:w-3 sm:h-12'
        : variant === 'slot'
          ? 'w-2 h-8 sm:w-2.5 sm:h-10'
          : 'w-1.5 h-7 sm:w-2 sm:h-8';
    const gapClass = variant === 'hud' ? 'gap-1.5' : 'gap-2';
    return (
      <span
        className={`inline-flex items-center justify-center ${gapClass}`}
        aria-hidden="true"
      >
        {Array.from({ length: value }).map((_, idx) => (
          <span key={idx} className={`${barClass} rounded-full bg-deep-blue`} />
        ))}
      </span>
    );
  }

  const dotClass =
    variant === 'header'
      ? 'w-7 h-7 sm:w-8 sm:h-8'
      : variant === 'slot'
        ? 'w-5 h-5 sm:w-6 sm:h-6'
        : 'w-4 h-4 sm:w-5 sm:h-5';
  const wrapClass =
    value >= 5
      ? variant === 'hud'
        ? 'max-w-[4.25rem] gap-1'
        : 'max-w-[7.5rem] gap-1.5'
      : variant === 'hud'
        ? 'gap-1.5'
        : 'gap-2.5';

  return (
    <span
      className={`inline-flex flex-wrap items-center justify-center ${wrapClass}`}
      aria-hidden="true"
    >
      {Array.from({ length: value }).map((_, idx) => (
        <span
          key={idx}
          className={`${dotClass} rounded-full bg-amber border-2 border-amber-b`}
        />
      ))}
    </span>
  );
}

export function Module1Numeros({
  faseId,
  round,
  onHint,
  onRoundComplete
}: Module1NumerosProps) {
  const target = TARGETS[round % TARGETS.length];
  const isCombinacoes = faseId === 'numeros-combinacoes';
  const panes = isCombinacoes ? COMBINACOES_PANES : BOLINHAS_PANES;
  const hudOrder = isCombinacoes ? COMBINACOES_HUD_ORDER : BOLINHAS_HUD_ORDER;

  const [activeKind, setActiveKind] = useState<RepresentationKind | null>(null);
  const [placedKinds, setPlacedKinds] = useState<RepresentationKind[]>([]);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const paneByKind = new Map(panes.map((p) => [p.kind, p]));

  const hudSlots: HudSlotItem[] = hudOrder.map((kind) => {
    const pane = paneByKind.get(kind)!;
    const alreadyPlaced = placedKinds.includes(kind);
    return {
      id: kind,
      label: pane.label,
      disabled: alreadyPlaced,
      visual: (
        <div className="min-w-[4.25rem] min-h-[3.25rem] px-2.5 py-1.5 rounded-xl bg-cream border-2 border-dashed border-soft-border flex items-center justify-center shadow-sm">
          <RepresentationVisual kind={kind} value={target} variant="hud" />
        </div>
      )
    };
  });

  function handlePlaceInPane(pane: WindowPaneConfig) {
    if (placedKinds.includes(pane.kind)) {
      return;
    }

    if (!activeKind) {
      onHint('Passo 1: toque em uma peça lá embaixo para escolher.');
      return;
    }

    if (activeKind !== pane.kind) {
      onHint(
        `Observe o desenho no topo desta janela. Procure a janela de ${paneByKind.get(activeKind)?.ariaName ?? 'igual'}.`
      );
      return;
    }

    const nextPlaced = [...placedKinds, pane.kind];
    setPlacedKinds(nextPlaced);
    setActiveKind(null);
    onHint('');

    if (nextPlaced.length === panes.length) {
      timerRef.current = window.setTimeout(() => {
        onRoundComplete();
      }, 550);
    }
  }

  return (
    <div className="flex flex-col justify-between gap-4 flex-1">
      <div className="flex-1 flex items-center justify-center py-2">
        <section
          aria-label={`Janelas do número ${target}`}
          className="w-full max-w-xl bg-cream border-[3px] border-b-[5px] border-ink/75 rounded-2xl overflow-hidden shadow-sm"
        >
          <div
            className={`grid ${
              isCombinacoes ? 'grid-cols-2' : 'grid-cols-2'
            } bg-ink/70 gap-[2.5px]`}
          >
            {panes.map((pane) => {
              const isPlaced = placedKinds.includes(pane.kind);
              const isReady = Boolean(activeKind) && !isPlaced;

              return (
                <div
                  key={pane.kind}
                  className="bg-cream px-4 py-5 sm:px-6 sm:py-6 flex flex-col items-center justify-between gap-4 min-h-[11.5rem] sm:min-h-[13.5rem]"
                >
                  <div className="min-h-[3.25rem] flex items-center justify-center">
                    <RepresentationVisual
                      kind={pane.kind}
                      value={target}
                      variant="header"
                    />
                  </div>

                  <button
                    type="button"
                    disabled={isPlaced}
                    onClick={() => handlePlaceInPane(pane)}
                    aria-label={
                      isPlaced
                        ? `Janela ${pane.ariaName} concluída`
                        : activeKind
                          ? `Colocar peça selecionada na janela de ${pane.ariaName}`
                          : `Espaço vazio da janela de ${pane.ariaName}`
                    }
                    className={`relative w-24 h-24 sm:w-28 sm:h-28 rounded-xl border-[2.5px] flex items-center justify-center transition-colors ${
                      isPlaced
                        ? 'bg-mint/45 border-mint-active-b cursor-default'
                        : isReady
                          ? 'bg-sky-pastel/20 border-dashed border-hud-blue cursor-pointer hover:bg-sky-pastel/35'
                          : 'bg-card border-soft-border cursor-pointer hover:border-hud-blue'
                    }`}
                  >
                    {isPlaced ? (
                      <>
                        <RepresentationVisual
                          kind={pane.kind}
                          value={target}
                          variant="slot"
                        />
                        <span
                          aria-hidden="true"
                          className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-mint-active border-2 border-mint-active-b text-ink text-xs font-extrabold flex items-center justify-center"
                        >
                          ✓
                        </span>
                      </>
                    ) : (
                      <span className="sr-only">
                        {isReady ? 'Toque para encaixar aqui' : 'Espaço para encaixar'}
                      </span>
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      <BottomHud
        slots={hudSlots}
        activeSlotId={activeKind}
        onSelectSlot={(id) => {
          const kind = id as RepresentationKind;
          setActiveKind((prev) => (prev === kind ? null : kind));
          onHint('');
        }}
      />
    </div>
  );
}
