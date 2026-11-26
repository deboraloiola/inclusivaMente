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
  const [solved, setSolved] = useState(false);

  const hudSlots: HudSlotItem[] = problem.opts.map((n) => ({
    id: String(n),
    label: `Resposta ${n}`,
    visual: <MontessoriNumberBlock value={n} />
  }));

  function handleConfirm() {
    if (!activeId) {
      onHint('Passo 1: escolha o resultado nos bloquinhos lá embaixo.');
      return;
    }
    if (Number(activeId) !== problem.ans) {
      onHint(`Conte as peças visuais com calma: ${problem.a} ${problem.op} ${problem.b} = ${problem.ans}.`);
      return;
    }
    setSolved(true);
    onHint('');
    window.setTimeout(() => {
      setSolved(false);
      setActiveId(null);
      onRoundComplete();
    }, 450);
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
            onClick={handleConfirm}
            className={`min-w-[4.5rem] min-h-[4.5rem] px-4 rounded-xl border-2 border-dashed font-extrabold text-2xl cursor-pointer flex items-center justify-center ${
              solved
                ? 'bg-mint-active border-mint-active-b'
                : 'bg-card border-hud-blue text-ink'
            }`}
          >
            {solved ? <MontessoriNumberBlock value={problem.ans} /> : activeId ?? '?'}
          </button>
        </div>
      </div>

      <BottomHud
        slots={hudSlots}
        activeSlotId={activeId}
        onSelectSlot={(id) => setActiveId((prev) => (prev === id ? null : id))}
      />
    </div>
  );
}
