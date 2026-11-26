import React, { useState } from 'react';
import { BottomHud, type HudSlotItem } from '../hud/BottomHud';
import { MontessoriNumberBlock } from '../hud/MontessoriNumberBlock';

interface Module2SequenciaProps {
  subetapa: string;
  round: number;
  onHint: (msg: string) => void;
  onRoundComplete: () => void;
}

function getSequenceConfig(subetapa: string, round: number) {
  if (subetapa === '1 a 20') {
    const sets = [
      { seq: [11, 12, null, 14, 15], answer: 13, options: [12, 13, 16, 18] },
      { seq: [16, null, 18, 19, 20], answer: 17, options: [15, 17, 18, 20] },
      { seq: [10, 11, 12, 13, null], answer: 14, options: [14, 15, 16, 12] }
    ];
    return sets[round % sets.length];
  }
  if (subetapa === '1 a 10') {
    const sets = [
      { seq: [5, 6, null, 8, 9], answer: 7, options: [6, 7, 8, 10] },
      { seq: [4, null, 6, 7, 8], answer: 5, options: [3, 5, 6, 9] },
      { seq: [6, 7, 8, null, 10], answer: 9, options: [7, 8, 9, 10] }
    ];
    return sets[round % sets.length];
  }
  const sets = [
    { seq: [1, 2, null, 4, 5], answer: 3, options: [2, 3, 4, 5] },
    { seq: [1, null, 3, 4, 5], answer: 2, options: [1, 2, 4, 5] },
    { seq: [1, 2, 3, 4, null], answer: 5, options: [2, 3, 4, 5] }
  ];
  return sets[round % sets.length];
}

export function Module2Sequencia({
  subetapa,
  round,
  onHint,
  onRoundComplete
}: Module2SequenciaProps) {
  const config = getSequenceConfig(subetapa, round);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [filled, setFilled] = useState(false);

  const hudSlots: HudSlotItem[] = config.options.map((n) => ({
    id: String(n),
    label: `Bloco ${n}`,
    visual: <MontessoriNumberBlock value={n} />
  }));

  function handleFillGap() {
    if (!activeId) {
      onHint('Passo 1: escolha um bloquinho lá embaixo.');
      return;
    }
    if (Number(activeId) !== config.answer) {
      onHint(`Olhe o número anterior na fila e conte mais 1. O número certo é ${config.answer}!`);
      return;
    }
    setFilled(true);
    onHint('');
    window.setTimeout(() => {
      setFilled(false);
      setActiveId(null);
      onRoundComplete();
    }, 450);
  }

  return (
    <div className="flex flex-col justify-between gap-4 flex-1">
      <div className="card-tactile p-6 flex flex-wrap items-center justify-center gap-3 flex-1">
        {config.seq.map((val, idx) =>
          val !== null ? (
            <MontessoriNumberBlock key={idx} value={val} />
          ) : (
            <button
              key={idx}
              type="button"
              onClick={handleFillGap}
              className={`min-w-[4.25rem] min-h-[4.25rem] px-3 rounded-xl border-2 border-dashed font-extrabold text-xl cursor-pointer flex items-center justify-center ${
                filled
                  ? 'bg-mint-active border-mint-active-b'
                  : 'bg-card border-hud-blue text-ink'
              }`}
            >
              {filled ? <MontessoriNumberBlock value={config.answer} /> : '?'}
            </button>
          )
        )}
      </div>

      <BottomHud
        slots={hudSlots}
        activeSlotId={activeId}
        onSelectSlot={(id) => setActiveId((prev) => (prev === id ? null : id))}
      />
    </div>
  );
}
