import React, { useState } from 'react';
import { BottomHud, type HudSlotItem } from '../hud/BottomHud';
import { MontessoriNumberBlock } from '../hud/MontessoriNumberBlock';

interface Module1NumerosProps {
  faseId: string;
  round: number;
  onHint: (msg: string) => void;
  onRoundComplete: () => void;
}

const TARGETS = [3, 5, 2];
const WORDS: Record<number, string> = {
  1: 'um',
  2: 'dois',
  3: 'três',
  4: 'quatro',
  5: 'cinco'
};

export function Module1Numeros({
  faseId,
  round,
  onHint,
  onRoundComplete
}: Module1NumerosProps) {
  const target = TARGETS[round % TARGETS.length];
  const [activeId, setActiveId] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState(false);

  const options = [2, 3, 4, 5];
  const hudSlots: HudSlotItem[] = options.map((n) => ({
    id: String(n),
    label: faseId === 'numeros-combinacoes' ? WORDS[n] : `Número ${n}`,
    visual: <MontessoriNumberBlock value={n} />
  }));

  function handleConfirmTarget() {
    if (!activeId) {
      onHint('Passo 1: toque no número correspondente lá embaixo.');
      return;
    }
    if (Number(activeId) !== target) {
      onHint(`Conte as bolinhas com o dedo uma por uma. São ${target}!`);
      return;
    }
    setConfirmed(true);
    onHint('');
    window.setTimeout(() => {
      setConfirmed(false);
      setActiveId(null);
      onRoundComplete();
    }, 450);
  }

  return (
    <div className="flex flex-col justify-between gap-4 flex-1">
      <div className="card-tactile p-6 flex flex-col items-center justify-center gap-5 flex-1">
        <div className="flex flex-wrap items-center justify-center gap-4">
          {Array.from({ length: target }).map((_, idx) => (
            <span
              key={idx}
              className="w-11 h-11 rounded-full bg-amber border-2 border-amber-b shadow-sm"
            />
          ))}
        </div>

        {faseId === 'numeros-combinacoes' && (
          <div className="flex items-center gap-3 px-4 py-2 rounded-xl bg-card border-2 border-soft-border">
            {Array.from({ length: target }).map((_, idx) => (
              <span key={idx} className="w-2.5 h-10 rounded-full bg-deep-blue" />
            ))}
            <span className="ml-2 font-extrabold text-lg">Palavra: {WORDS[target]}</span>
          </div>
        )}

        <button
          type="button"
          onClick={handleConfirmTarget}
          className={`min-w-[11rem] min-h-[4.5rem] px-6 rounded-2xl border-2 border-dashed font-extrabold text-lg cursor-pointer flex items-center justify-center gap-2 ${
            confirmed
              ? 'bg-mint-active border-mint-active-b text-ink'
              : 'bg-card border-hud-blue text-ink'
          }`}
        >
          {confirmed ? (
            <MontessoriNumberBlock value={target} />
          ) : activeId ? (
            <span>Colocar {activeId} aqui ✓</span>
          ) : (
            <span>Toque aqui para responder</span>
          )}
        </button>
      </div>

      <BottomHud
        slots={hudSlots}
        activeSlotId={activeId}
        onSelectSlot={(id) => setActiveId((prev) => (prev === id ? null : id))}
      />
    </div>
  );
}
