import React, { useState } from 'react';
import { BottomHud, type HudSlotItem } from '../hud/BottomHud';
import { MontessoriNumberBlock } from '../hud/MontessoriNumberBlock';

interface Module5OperacoesProps {
  subetapa: string;
  round: number;
  onHint: (msg: string) => void;
  onRoundComplete: () => void;
}

const PROBLEMS: Record<string, { a: number; op: string; b: number; ans: number; opts: number[] }[]> = {
  Adição: [
    { a: 2, op: '+', b: 3, ans: 5, opts: [4, 5, 6, 7] },
    { a: 4, op: '+', b: 3, ans: 7, opts: [5, 6, 7, 8] },
    { a: 3, op: '+', b: 5, ans: 8, opts: [6, 7, 8, 9] }
  ],
  Subtração: [
    { a: 5, op: '−', b: 2, ans: 3, opts: [2, 3, 4, 5] },
    { a: 8, op: '−', b: 3, ans: 5, opts: [4, 5, 6, 7] },
    { a: 6, op: '−', b: 4, ans: 2, opts: [1, 2, 3, 4] }
  ],
  Multiplicação: [
    { a: 2, op: '×', b: 3, ans: 6, opts: [4, 5, 6, 8] },
    { a: 3, op: '×', b: 2, ans: 6, opts: [5, 6, 7, 9] },
    { a: 2, op: '×', b: 4, ans: 8, opts: [6, 7, 8, 10] }
  ],
  Divisão: [
    { a: 6, op: '÷', b: 2, ans: 3, opts: [2, 3, 4, 5] },
    { a: 8, op: '÷', b: 2, ans: 4, opts: [2, 3, 4, 6] },
    { a: 9, op: '÷', b: 3, ans: 3, opts: [2, 3, 4, 6] }
  ]
};

export function Module5Operacoes({
  subetapa,
  round,
  onHint,
  onRoundComplete
}: Module5OperacoesProps) {
  const list = PROBLEMS[subetapa] ?? PROBLEMS['Adição'];
  const problem = list[round % list.length];
  const [activeId, setActiveId] = useState<string | null>(null);
  const [placedAnswer, setPlacedAnswer] = useState<number | null>(null);

  const isSolved = placedAnswer === problem.ans;

  const hudSlots: HudSlotItem[] = problem.opts.map((n) => ({
    id: String(n),
    label: `Resposta ${n}`,
    disabled: placedAnswer === n,
    visual: <MontessoriNumberBlock value={n} />
  }));

  function handleConfirm() {
    if (isSolved) {
      return;
    }

    if (!activeId) {
      if (placedAnswer !== null) {
        setPlacedAnswer(null);
        onHint('');
      } else {
        onHint('Passo 1: escolha o resultado nos bloquinhos lá embaixo.');
      }
      return;
    }

    const chosen = Number(activeId);
    setPlacedAnswer(chosen);
    setActiveId(null);

    if (chosen === problem.ans) {
      onHint('');
    } else {
      onHint('Toque na resposta se quiser trocar por outro bloquinho.');
    }
  }

  return (
    <div className="flex flex-col justify-between gap-4 flex-1">
      <div className="card-tactile p-6 flex flex-col items-center justify-center gap-6 flex-1">
        <div className="flex flex-wrap items-center justify-center gap-4 text-3xl font-extrabold">
          <div className="flex flex-col items-center gap-2">
            <MontessoriNumberBlock value={problem.a} />
            <div className="flex gap-1">
              {Array.from({ length: problem.a }).map((_, i) => (
                <span key={i} className="w-3.5 h-3.5 rounded-full bg-sky-pastel border border-sky-pastel-b" />
              ))}
            </div>
          </div>

          <span>{problem.op}</span>

          <div className="flex flex-col items-center gap-2">
            <MontessoriNumberBlock value={problem.b} />
            <div className="flex gap-1">
              {Array.from({ length: problem.b }).map((_, i) => (
                <span key={i} className="w-3.5 h-3.5 rounded-full bg-amber border border-amber-b" />
              ))}
            </div>
          </div>

          <span>=</span>

          <button
            type="button"
            disabled={isSolved}
            onClick={handleConfirm}
            className={`min-w-[4.5rem] min-h-[4.5rem] px-4 rounded-xl border-2 border-solid font-extrabold text-2xl flex items-center justify-center ${
              isSolved
                ? 'bg-mint-active border-mint-active-b cursor-default'
                : 'bg-card border-hud-blue text-ink cursor-pointer'
            }`}
          >
            {placedAnswer !== null ? <MontessoriNumberBlock value={placedAnswer} /> : '?'}
          </button>
        </div>
      </div>

      <BottomHud
        slots={hudSlots}
        activeSlotId={activeId}
        celebrating={isSolved}
        onContinue={onRoundComplete}
        onSelectSlot={(id) => {
          setActiveId((prev) => (prev === id ? null : id));
          onHint('');
        }}
      />
    </div>
  );
}
