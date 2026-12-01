import { useState } from 'react';
import type { ModoSensorialVisual } from '@inclusivamente/shared';
import { isSaposPhase } from '../../lib/saposLevels';
import { BottomHud, getDecimalHudSlots } from '../hud/BottomHud';
import { SensoryStage3D } from '../three/SensoryStage3D';
import {
  CentenaMesh,
  DezenaMesh,
  MilharMesh,
  UnidadeMesh
} from '../three/ProceduralGoldenBeads3D';
import { CasinhaAnimaisActivity } from './CasinhaAnimaisActivity';
import { SaposContagemActivity } from './SaposContagemActivity';
import { TenFrameActivity } from './TenFrameActivity';

interface Module3AssociacaoProps {
  faseId: string;
  subetapa: string;
  round: number;
  sessionSeed?: number;
  modoVisual: ModoSensorialVisual;
  onExitAr: () => void;
  onHint: (msg: string) => void;
  onRoundComplete: () => void;
}

export function Module3Associacao({
  faseId,
  subetapa,
  round,
  sessionSeed = 1,
  modoVisual,
  onExitAr,
  onHint,
  onRoundComplete
}: Module3AssociacaoProps) {
  const [activeId, setActiveId] = useState<string | null>(
    faseId === 'dourado-exploracao' ? 'unidade' : null
  );
  const [arPlaced, setArPlaced] = useState(modoVisual !== 'webar');

  if (isSaposPhase(faseId)) {
    return (
      <SaposContagemActivity
        faseId={faseId}
        round={round}
        sessionSeed={sessionSeed}
        onHint={onHint}
        onRoundComplete={onRoundComplete}
      />
    );
  }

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
    const exploreAction = (
      <div className="fixed bottom-32 sm:bottom-36 left-1/2 -translate-x-1/2 z-20 pointer-events-auto">
        <button
          type="button"
          onClick={onRoundComplete}
          className="btn-pill bg-mint-active text-ink border-mint-active-b shadow-lg"
        >
          Já explorei esta peça →
        </button>
      </div>
    );
    return (
      <div className="flex flex-col justify-between gap-4 flex-1">
        <SensoryStage3D
          modoVisual={modoVisual}
          onExitAr={onExitAr}
          onPlacedChange={setArPlaced}
          arOverlay={
            <div className="space-y-3">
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
            </div>
          }
        >
          {activeId === 'unidade' && <UnidadeMesh position={[0, 0.3, 0]} scale={1.5} />}
          {activeId === 'dezena' && <DezenaMesh position={[0, 1.3, 0]} />}
          {activeId === 'centena' && <CentenaMesh position={[0, 0.2, 0]} />}
          {activeId === 'milhar' && <MilharMesh position={[0, 1.15, 0]} />}
        </SensoryStage3D>

        {arPlaced && modoVisual !== 'webar' && (
          <>
            {exploreAction}
            {hudElement}
          </>
        )}
      </div>
    );
  }

  if (faseId === 'cachorros-casinha' || faseId.startsWith('casinha-nivel-')) {
    return (
      <CasinhaAnimaisActivity
        faseId={faseId}
        round={round}
        modoVisual={modoVisual}
        onExitAr={onExitAr}
        onHint={onHint}
        onRoundComplete={onRoundComplete}
      />
    );
  }

  if (faseId === 'estrelas-ten-frame' || faseId.startsWith('estrelas-nivel-')) {
    return (
      <TenFrameActivity
        faseId={faseId}
        subetapa={subetapa}
        round={round}
        sessionSeed={sessionSeed}
        onHint={onHint}
        onRoundComplete={onRoundComplete}
      />
    );
  }

  return (
    <SaposContagemActivity
      faseId={faseId}
      round={round}
      sessionSeed={sessionSeed}
      onHint={onHint}
      onRoundComplete={onRoundComplete}
    />
  );
}
