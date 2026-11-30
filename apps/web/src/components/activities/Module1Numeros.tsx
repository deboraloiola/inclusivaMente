import React, { useEffect, useRef, useState } from 'react';

interface Module1NumerosProps {
  faseId: string;
  round: number;
  onHint: (msg: string) => void;
  onRoundComplete: () => void;
}

type RepresentationKind = 'numeral' | 'palavra' | 'linhas' | 'bolinhas';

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

const CARD_BG_VAR: Record<RepresentationKind, string> = {
  numeral: 'var(--deck-card-lilac)',
  bolinhas: 'var(--deck-card-mint)',
  palavra: 'var(--deck-card-sky)',
  linhas: 'var(--deck-card-peach)'
};

const COMBINACOES_PANES: WindowPaneConfig[] = [
  { kind: 'numeral', label: 'número', ariaName: 'número' },
  { kind: 'palavra', label: 'palavra', ariaName: 'palavra' },
  { kind: 'linhas', label: 'linhas', ariaName: 'linhas' },
  { kind: 'bolinhas', label: 'bolinhas', ariaName: 'bolinhas' }
];

const COMBINACOES_HUD_ORDER: RepresentationKind[] = [
  'numeral',
  'bolinhas',
  'palavra',
  'linhas'
];

const BOLINHAS_PANES: WindowPaneConfig[] = [
  { kind: 'numeral', label: 'número', ariaName: 'número' },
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
  variant: 'header' | 'card';
}) {
  if (kind === 'numeral') {
    const sizeClass =
      variant === 'header' ? 'text-4xl sm:text-5xl' : 'text-2xl sm:text-3xl';
    return (
      <span className={`${sizeClass} font-extrabold text-ink leading-none select-none`}>
        {value}
      </span>
    );
  }

  if (kind === 'palavra') {
    const sizeClass =
      variant === 'header' ? 'text-2xl sm:text-3xl' : 'text-lg sm:text-xl';
    return (
      <span className={`${sizeClass} font-extrabold text-ink leading-none select-none`}>
        {WORDS[value]}
      </span>
    );
  }

  if (kind === 'linhas') {
    const barClass =
      variant === 'header'
        ? 'w-2.5 h-10 sm:w-3 sm:h-11'
        : 'w-2 h-8 sm:w-2.5 sm:h-9';
    const gapClass = variant === 'header' ? 'gap-2' : 'gap-1.5';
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
      : value >= 5
        ? 'w-4 h-4 sm:w-4.5 sm:h-4.5'
        : 'w-5 h-5 sm:w-6 sm:h-6';
  const wrapClass =
    value >= 5
      ? variant === 'header'
        ? 'max-w-[7.5rem] gap-1.5'
        : 'max-w-[4.75rem] gap-1'
      : variant === 'header'
        ? 'gap-2.5'
        : 'gap-1.5';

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

function DeckRepresentationCard({
  kind,
  value,
  label,
  className = ''
}: {
  kind: RepresentationKind;
  value: number;
  label: string;
  className?: string;
}) {
  const pillPadding = kind === 'bolinhas' ? 'px-2.5 py-2' : 'px-3.5 py-2.5';

  return (
    <div
      className={`w-full h-full rounded-2xl px-2.5 py-3 flex flex-col items-center justify-between select-none ${className}`}
      style={{ backgroundColor: CARD_BG_VAR[kind] }}
    >
      <div className="flex-1 w-full flex items-center justify-center">
        <div
          className={`min-w-[3.75rem] sm:min-w-[4.5rem] min-h-[3.25rem] sm:min-h-[3.75rem] ${pillPadding} rounded-2xl bg-cream flex items-center justify-center shadow-[0_3px_8px_rgba(35,42,52,0.12)]`}
        >
          <RepresentationVisual kind={kind} value={value} variant="card" />
        </div>
      </div>
      <span className="deck-card-label text-[0.9rem] sm:text-[1.05rem] font-extrabold tracking-tight leading-none pt-1">
        {label}
      </span>
    </div>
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

  function handlePlaceInPane(pane: WindowPaneConfig) {
    if (placedKinds.includes(pane.kind)) {
      return;
    }

    if (!activeKind) {
      onHint('Passo 1: toque em uma carta lá embaixo para escolher.');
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
      }, 600);
    }
  }

  return (
    <div className="flex flex-col justify-between gap-4 flex-1">
      <div className="flex-1 flex items-center justify-center py-1">
        <section
          aria-label={`Janelas do número ${target}`}
          className="w-full max-w-xl bg-cream border-[3px] border-b-[5px] border-ink/75 rounded-2xl overflow-hidden shadow-sm"
        >
          <div className="grid grid-cols-2 bg-ink/70 gap-[2.5px]">
            {panes.map((pane) => {
              const isPlaced = placedKinds.includes(pane.kind);
              const isReady = Boolean(activeKind) && !isPlaced;

              return (
                <div
                  key={pane.kind}
                  className="bg-cream px-4 py-4 sm:px-6 sm:py-5 flex flex-col items-center justify-between gap-3"
                >
                  <div className="min-h-[2.75rem] sm:min-h-[3.25rem] flex items-center justify-center">
                    <RepresentationVisual
                      kind={pane.kind}
                      value={target}
                      variant="header"
                    />
                  </div>

                  {isPlaced ? (
                    <div
                      aria-label={`Janela ${pane.ariaName} concluída`}
                      className="w-[6.25rem] h-[7.75rem] sm:w-[7.25rem] sm:h-[9rem] rounded-2xl shadow-sm"
                    >
                      <DeckRepresentationCard
                        kind={pane.kind}
                        value={target}
                        label={pane.label}
                      />
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handlePlaceInPane(pane)}
                      aria-label={
                        activeKind
                          ? `Colocar carta selecionada na janela de ${pane.ariaName}`
                          : `Espaço vazio da janela de ${pane.ariaName}`
                      }
                      className={`w-[6.25rem] h-[7.75rem] sm:w-[7.25rem] sm:h-[9rem] rounded-2xl border-[2.5px] border-solid flex items-center justify-center cursor-pointer transition-colors ${
                        isReady
                          ? 'bg-sky-pastel/20 border-hud-blue hover:bg-sky-pastel/35'
                          : 'bg-card border-soft-border hover:border-hud-blue'
                      }`}
                    >
                      <span className="sr-only">
                        {isReady ? 'Toque para encaixar aqui' : 'Espaço para encaixar'}
                      </span>
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </div>

      <nav
        aria-label="Cartas disponíveis para selecionar"
        onClick={(e) => e.stopPropagation()}
        className="fixed bottom-3 left-1/2 -translate-x-1/2 z-20 max-w-[calc(100%-1rem)] rounded-[1.25rem] px-5 pb-3 pt-0 sm:px-10 sm:pb-3.5 shadow-xl pointer-events-auto overflow-visible"
        style={{ backgroundColor: 'var(--deck-navy)' }}
      >
        <div className="flex flex-nowrap items-end gap-3 sm:gap-4 overflow-visible">
          {hudOrder.map((kind) => {
            const pane = paneByKind.get(kind)!;
            const alreadyPlaced = placedKinds.includes(kind);
            const isActive = activeKind === kind;

            if (alreadyPlaced) {
              return (
                <div
                  key={kind}
                  aria-hidden="true"
                  className="w-[6.25rem] h-[7.75rem] sm:w-[7.25rem] sm:h-[9rem] shrink-0 -mt-4 sm:-mt-5 pointer-events-none"
                />
              );
            }

            return (
              <button
                key={kind}
                type="button"
                aria-pressed={isActive}
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveKind((prev) => (prev === kind ? null : kind));
                  onHint('');
                }}
                className={`w-[6.25rem] h-[7.75rem] sm:w-[7.25rem] sm:h-[9rem] shrink-0 -mt-4 sm:-mt-5 rounded-2xl p-0 border-0 bg-transparent cursor-pointer transition-transform duration-150 ${
                  isActive
                    ? '-translate-y-2.5 ring-[3px] ring-cream shadow-lg'
                    : 'hover:-translate-y-1 shadow-md'
                }`}
              >
                <DeckRepresentationCard
                  kind={kind}
                  value={target}
                  label={pane.label}
                />
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
