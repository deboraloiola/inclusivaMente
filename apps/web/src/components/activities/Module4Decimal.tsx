import React, { useState } from 'react';
import type { ModoSensorialVisual } from '@inclusivamente/shared';
import { BottomHud, getDecimalHudSlots, type HudSlotItem } from '../hud/BottomHud';
import { SensoryStage3D } from '../three/SensoryStage3D';
import { ProceduralAbacus3D } from '../three/ProceduralAbacus3D';
import { ProceduralCylinders3D, type CylinderSlot } from '../three/ProceduralCylinders3D';
import { DezenaMesh, UnidadeMesh } from '../three/ProceduralGoldenBeads3D';

interface Module4DecimalProps {
  faseId: string;
  subetapa: string;
  round: number;
  modoVisual: ModoSensorialVisual;
  onExitAr: () => void;
  onExitVr: () => void;
  onHint: (msg: string) => void;
  onRoundComplete: () => void;
}

export function Module4Decimal({
  faseId,
  subetapa,
  round,
  modoVisual,
  onExitAr,
  onExitVr,
  onHint,
  onRoundComplete
}: Module4DecimalProps) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const [dezenasCount, setDezenasCount] = useState(0);
  const [unidadesCount, setUnidadesCount] = useState(0);
  const [centenasCount, setCentenasCount] = useState(0);

  if (faseId === 'decimal-abaco') {
    const target = [13, 24, 121][round % 3];
    const currentTotal = centenasCount * 100 + dezenasCount * 10 + unidadesCount;

    return (
      <div className="flex flex-col justify-between gap-4 flex-1">
        <SensoryStage3D modoVisual={modoVisual} onExitAr={onExitAr} onExitVr={onExitVr}>
          <ProceduralAbacus3D
            centenas={centenasCount}
            dezenas={dezenasCount}
            unidades={unidadesCount}
            onToggleRod={(rod) => {
              if (rod === 'unidade') setUnidadesCount((v) => (v + 1) % 10);
              if (rod === 'dezena') setDezenasCount((v) => (v + 1) % 10);
              if (rod === 'centena') setCentenasCount((v) => (v + 1) % 10);
            }}
          />
        </SensoryStage3D>

        <div className="card-tactile p-4 flex flex-wrap items-center justify-between gap-3">
          <span className="font-extrabold text-lg">
            Meta: {target} · No ábaco: {currentTotal}
          </span>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setCentenasCount((v) => (v + 1) % 10)}
              className="btn-pill bg-sky-pastel text-ink border-sky-pastel-b"
            >
              +1 Centena ({centenasCount})
            </button>
            <button
              type="button"
              onClick={() => setDezenasCount((v) => (v + 1) % 10)}
              className="btn-pill bg-amber text-ink border-amber-b"
            >
              +1 Dezena ({dezenasCount})
            </button>
            <button
              type="button"
              onClick={() => setUnidadesCount((v) => (v + 1) % 10)}
              className="btn-pill bg-mint text-ink border-mint-b"
            >
              +1 Unidade ({unidadesCount})
            </button>
            <button
              type="button"
              onClick={() => {
                if (currentTotal !== target) {
                  onHint(`Monte o número ${target} no ábaco. Agora você tem ${currentTotal}.`);
                  return;
                }
                onHint('');
                setCentenasCount(0);
                setDezenasCount(0);
                setUnidadesCount(0);
                onRoundComplete();
              }}
              className="btn-pill bg-mint-active text-ink border-mint-active-b"
            >
              Confirmar
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (faseId === 'decimal-cilindros') {
    const sets: Record<string, number[]> = {
      '1, 2, 3, 4': [1, 2, 3, 4],
      '1, 10, 100, 1000': [1, 10, 100, 1000],
      'Aleatório': [2, 13, 150, 1200]
    };
    const values = sets[subetapa] ?? sets['1, 2, 3, 4'];
    const [placedVals, setPlacedVals] = useState<(number | null)[]>(() => values.map(() => null));

    const cylSlots: CylinderSlot[] = values.map((val, idx) => ({
      index: idx,
      expectedHeight: 0.7 + idx * 0.45,
      placedHeight: placedVals[idx] !== null ? 0.7 + idx * 0.45 : null
    }));

    const hudSlots: HudSlotItem[] = [...values].reverse().map((val) => ({
      id: `ord-${val}`,
      label: String(val),
      disabled: placedVals.includes(val),
      visual: (
        <span className="px-3 py-2 rounded-xl bg-amber border-2 border-amber-b font-extrabold text-ink text-lg">
          {val}
        </span>
      )
    }));

    return (
      <div className="flex flex-col justify-between gap-4 flex-1">
        <SensoryStage3D modoVisual={modoVisual} onExitAr={onExitAr} onExitVr={onExitVr}>
          <ProceduralCylinders3D
            slots={cylSlots}
            onSelectSlot={(idx) => {
              if (!activeId) {
                onHint('Passo 1: escolha um número no HUD de baixo.');
                return;
              }
              const val = Number(activeId.replace('ord-', ''));
              if (val !== values[idx]) {
                onHint(`Ordene do menor para o maior. Aqui vai o ${values[idx]}.`);
                return;
              }
              const next = [...placedVals];
              next[idx] = val;
              setPlacedVals(next);
              setActiveId(null);
              onHint('');
              if (next.every((v) => v !== null)) {
                window.setTimeout(() => onRoundComplete(), 450);
              }
            }}
          />
        </SensoryStage3D>

        <div className="flex flex-wrap justify-center gap-2">
          {values.map((_, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => {
                if (!activeId) {
                  onHint('Passo 1: escolha um número no HUD de baixo.');
                  return;
                }
                const val = Number(activeId.replace('ord-', ''));
                if (val !== values[idx]) {
                  onHint(`Ordene do menor para o maior. Aqui vai o ${values[idx]}.`);
                  return;
                }
                const next = [...placedVals];
                next[idx] = val;
                setPlacedVals(next);
                setActiveId(null);
                onHint('');
                if (next.every((v) => v !== null)) {
                  window.setTimeout(() => onRoundComplete(), 450);
                }
              }}
              className={`btn-pill ${
                placedVals[idx] !== null
                  ? 'bg-mint-active text-ink border-mint-active-b'
                  : 'bg-cream text-ink border-soft-border'
              }`}
            >
              {placedVals[idx] !== null ? `${placedVals[idx]} ✓` : `Posição ${idx + 1}`}
            </button>
          ))}
        </div>

        <BottomHud
          slots={hudSlots}
          activeSlotId={activeId}
          onSelectSlot={(id) => setActiveId((prev) => (prev === id ? null : id))}
        />
      </div>
    );
  }

  const target = [13, 24, 31][round % 3];
  const current = dezenasCount * 10 + unidadesCount;
  const hudSlots = getDecimalHudSlots(target);

  return (
    <div className="flex flex-col justify-between gap-4 flex-1">
      <SensoryStage3D modoVisual={modoVisual} onExitAr={onExitAr} onExitVr={onExitVr}>
        {Array.from({ length: dezenasCount }).map((_, idx) => (
          <DezenaMesh key={`d-${idx}`} position={[-1.8 + idx * 0.65, 1.25, 0]} />
        ))}
        {Array.from({ length: unidadesCount }).map((_, idx) => (
          <UnidadeMesh key={`u-${idx}`} position={[0.8 + (idx % 3) * 0.65, 0.25, Math.floor(idx / 3) * 0.65]} />
        ))}
      </SensoryStage3D>

      <div className="card-tactile p-4 flex flex-wrap items-center justify-between gap-3">
        <span className="font-extrabold text-lg">
          Monte {target} · Atual: {current} ({dezenasCount}D + {unidadesCount}U)
        </span>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => {
              if (activeId === 'dezena') setDezenasCount((v) => v + 1);
              else if (activeId === 'unidade') setUnidadesCount((v) => v + 1);
              else onHint('Passo 1: toque em "dezena" ou "unidade" no HUD de baixo.');
            }}
            className="btn-pill bg-sky-pastel text-ink border-sky-pastel-b"
          >
            Adicionar peça na mesa
          </button>
          <button
            type="button"
            onClick={() => {
              if (current !== target) {
                onHint(`Precisamos de ${Math.floor(target / 10)} dezenas e ${target % 10} unidades.`);
                return;
              }
              onHint('');
              setDezenasCount(0);
              setUnidadesCount(0);
              setActiveId(null);
              onRoundComplete();
            }}
            className="btn-pill bg-mint-active text-ink border-mint-active-b"
          >
            Confirmar número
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
