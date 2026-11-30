import React, { useState } from 'react';
import type { ModoSensorialVisual } from '@inclusivamente/shared';
import { BottomHud, getDecimalHudSlots, type HudSlotItem } from '../hud/BottomHud';
import { MontessoriNumberBlock } from '../hud/MontessoriNumberBlock';
import { SensoryStage3D } from '../three/SensoryStage3D';
import {
  CentenaMesh,
  DezenaMesh,
  MilharMesh,
  UnidadeMesh
} from '../three/ProceduralGoldenBeads3D';

interface Module3AssociacaoProps {
  faseId: string;
  subetapa: string;
  round: number;
  modoVisual: ModoSensorialVisual;
  onExitAr: () => void;
  onExitVr: () => void;
  onHint: (msg: string) => void;
  onRoundComplete: () => void;
}

function FrogSvg() {
  return (
    <svg width="46" height="40" viewBox="0 0 46 40" fill="none" aria-hidden="true">
      <ellipse cx="23" cy="24" rx="16" ry="11" fill="#4EC58E" stroke="#218358" strokeWidth="2" />
      <circle cx="15" cy="12" r="5" fill="#B0DDC1" stroke="#218358" strokeWidth="2" />
      <circle cx="31" cy="12" r="5" fill="#B0DDC1" stroke="#218358" strokeWidth="2" />
      <circle cx="15" cy="12" r="2" fill="#2D3138" />
      <circle cx="31" cy="12" r="2" fill="#2D3138" />
    </svg>
  );
}

function DogSvg() {
  return (
    <svg width="44" height="44" viewBox="0 0 44 44" fill="none" aria-hidden="true">
      <circle cx="22" cy="24" r="13" fill="#F6AD49" stroke="#8A5E14" strokeWidth="2" />
      <ellipse cx="10" cy="21" rx="4" ry="8" fill="#D98B26" stroke="#8A5E14" strokeWidth="2" />
      <ellipse cx="34" cy="21" rx="4" ry="8" fill="#D98B26" stroke="#8A5E14" strokeWidth="2" />
      <circle cx="17" cy="22" r="2" fill="#2D3138" />
      <circle cx="27" cy="22" r="2" fill="#2D3138" />
      <ellipse cx="22" cy="27" rx="3" ry="2" fill="#2D3138" />
    </svg>
  );
}

export function Module3Associacao({
  faseId,
  subetapa,
  round,
  modoVisual,
  onExitAr,
  onExitVr,
  onHint,
  onRoundComplete
}: Module3AssociacaoProps) {
  const [activeId, setActiveId] = useState<string | null>(
    faseId === 'dourado-exploracao' ? 'unidade' : null
  );
  const [placedCount, setPlacedCount] = useState(0);
  const [placedAnswer, setPlacedAnswer] = useState<number | null>(null);
  const [arPlaced, setArPlaced] = useState(modoVisual !== 'webar');

  if (faseId === 'dourado-exploracao') {
    const slots = getDecimalHudSlots(1000);
    const hudElement = (
      <BottomHud
        slots={slots}
        activeSlotId={activeId}
        floating={modoVisual !== 'webar'}
        onSelectSlot={(id) => setActiveId(id)}
      />
    );
    return (
      <div className="flex flex-col justify-between gap-4 flex-1">
        <SensoryStage3D
          modoVisual={modoVisual}
          onExitAr={onExitAr}
          onExitVr={onExitVr}
          onPlacedChange={setArPlaced}
          arOverlay={hudElement}
        >
          {activeId === 'unidade' && <UnidadeMesh position={[0, 0.3, 0]} />}
          {activeId === 'dezena' && <DezenaMesh position={[0, 1.3, 0]} />}
          {activeId === 'centena' && <CentenaMesh position={[0, 0.2, 0]} />}
          {activeId === 'milhar' && <MilharMesh position={[0, 1.1, 0]} />}
        </SensoryStage3D>

        {arPlaced && modoVisual !== 'webar' && (
          <>
            <div className="flex justify-center">
              <button
                type="button"
                onClick={onRoundComplete}
                className="btn-pill bg-mint-active text-ink border-mint-active-b"
              >
                Já explorei esta peça →
              </button>
            </div>
            {hudElement}
          </>
        )}
      </div>
    );
  }

  if (faseId === 'cachorros-casinha') {
    const targetDogs = [2, 4, 3][round % 3];
    const isSolved = placedCount === targetDogs;
    const hudSlots: HudSlotItem[] = [
      { id: 'dog', label: 'Cachorro', visual: <DogSvg /> }
    ];

    return (
      <div className="flex flex-col justify-between gap-4 flex-1">
        <SensoryStage3D modoVisual={modoVisual} onExitAr={onExitAr} onExitVr={onExitVr}>
          <mesh position={[0, 0.9, -0.6]} castShadow receiveShadow>
            <boxGeometry args={[2.6, 1.6, 1.8]} />
            <meshStandardMaterial color="#F5E07E" roughness={0.7} />
          </mesh>
          <mesh position={[0, 2.05, -0.6]} rotation={[0, Math.PI / 4, 0]} castShadow>
            <coneGeometry args={[2.1, 1.1, 4]} />
            <meshStandardMaterial color="#F2B8C6" roughness={0.65} />
          </mesh>
          {Array.from({ length: placedCount }).map((_, idx) => (
            <mesh key={idx} position={[-1.2 + idx * 0.8, 0.4, 1.1]} castShadow>
              <boxGeometry args={[0.5, 0.55, 0.6]} />
              <meshStandardMaterial color="#F6AD49" />
            </mesh>
          ))}
        </SensoryStage3D>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <span className="font-extrabold text-lg">
            Na casinha: {placedCount} de {targetDogs}
          </span>
          <button
            type="button"
            disabled={isSolved}
            onClick={() => {
              if (activeId !== 'dog') {
                onHint('Passo 1: toque no cachorro no HUD de baixo.');
                return;
              }
              setPlacedCount((v) => v + 1);
              onHint('');
            }}
            className="btn-pill bg-mint-active text-ink border-mint-active-b"
          >
            Colocar cachorro na casinha
          </button>
          {placedCount > 0 && !isSolved && (
            <button
              type="button"
              onClick={() => {
                setPlacedCount((v) => Math.max(0, v - 1));
                onHint('');
              }}
              className="btn-pill bg-card text-ink border-soft-border"
            >
              Tirar 1 cachorro
            </button>
          )}
        </div>

        <BottomHud
          slots={hudSlots}
          activeSlotId={activeId}
          celebrating={isSolved}
          onContinue={onRoundComplete}
          onSelectSlot={(id) => setActiveId((prev) => (prev === id ? null : id))}
        />
      </div>
    );
  }

  if (faseId === 'estrelas-ten-frame') {
    const targetStars = [6, 10, 9][round % 3];
    const isSolved = placedAnswer === targetStars;
    const options = [6, 8, 9, 10];
    const hudSlots: HudSlotItem[] = options.map((n) => ({
      id: String(n),
      label: `Número ${n}`,
      disabled: placedAnswer === n,
      visual: <MontessoriNumberBlock value={n} />
    }));

    return (
      <div className="flex flex-col justify-between gap-4 flex-1">
        <div className="card-tactile p-5 flex flex-col items-center justify-center gap-4 flex-1">
          <span className="text-sm font-bold text-ink-muted">
            Abordagem selecionada: {subetapa || 'Ten-Frame'}
          </span>
          <div className="grid grid-cols-5 gap-2 p-3 rounded-2xl bg-card border-2 border-soft-border">
            {Array.from({ length: 10 }).map((_, idx) => (
              <div
                key={idx}
                className="w-12 h-12 rounded-xl border-2 border-soft-border bg-cream flex items-center justify-center font-extrabold text-xl"
              >
                {idx < targetStars ? '★' : ''}
              </div>
            ))}
          </div>

          <button
            type="button"
            disabled={isSolved}
            onClick={() => {
              if (!activeId) {
                if (placedAnswer !== null) {
                  setPlacedAnswer(null);
                  onHint('');
                } else {
                  onHint('Passo 1: escolha o total de estrelas lá embaixo.');
                }
                return;
              }
              const chosen = Number(activeId);
              setPlacedAnswer(chosen);
              setActiveId(null);
              if (chosen === targetStars) {
                onHint('');
              } else {
                onHint('Toque na resposta se quiser trocar por outro número.');
              }
            }}
            className={`btn-pill ${
              isSolved
                ? 'bg-mint-active text-ink border-mint-active-b cursor-default'
                : 'bg-card text-ink border-hud-blue'
            }`}
          >
            {placedAnswer !== null
              ? `${placedAnswer} estrelas`
              : activeId
                ? `Colocar ${activeId} estrelas`
                : 'Toque para responder'}
          </button>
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

  const targetFrogs = [3, 5, 4][round % 3];
  const isFrogsSolved = placedAnswer === targetFrogs;
  const frogOptions = [2, 3, 4, 5];
  const frogSlots: HudSlotItem[] = frogOptions.map((n) => ({
    id: String(n),
    label: `Número ${n}`,
    disabled: placedAnswer === n,
    visual: <MontessoriNumberBlock value={n} />
  }));

  return (
    <div className="flex flex-col justify-between gap-4 flex-1">
      <div className="card-tactile p-6 flex flex-col items-center justify-center gap-5 flex-1">
        <div className="flex flex-wrap justify-center gap-4">
          {Array.from({ length: targetFrogs }).map((_, idx) => (
            <FrogSvg key={idx} />
          ))}
        </div>

        <button
          type="button"
          disabled={isFrogsSolved}
          onClick={() => {
            if (!activeId) {
              if (placedAnswer !== null) {
                setPlacedAnswer(null);
                onHint('');
              } else {
                onHint('Passo 1: toque no número de sapos lá embaixo.');
              }
              return;
            }
            const chosen = Number(activeId);
            setPlacedAnswer(chosen);
            setActiveId(null);
            if (chosen === targetFrogs) {
              onHint('');
            } else {
              onHint('Toque na resposta se quiser trocar por outro número.');
            }
          }}
          className={`btn-pill ${
            isFrogsSolved
              ? 'bg-mint-active text-ink border-mint-active-b cursor-default'
              : 'bg-card text-ink border-hud-blue'
          }`}
        >
          {placedAnswer !== null
            ? `Eu vejo ${placedAnswer} sapos`
            : activeId
              ? `Colocar ${activeId} sapos`
              : 'Eu vejo [ ] sapos'}
        </button>
      </div>

      <BottomHud
        slots={frogSlots}
        activeSlotId={activeId}
        celebrating={isFrogsSolved}
        onContinue={onRoundComplete}
        onSelectSlot={(id) => {
          setActiveId((prev) => (prev === id ? null : id));
          onHint('');
        }}
      />
    </div>
  );
}
