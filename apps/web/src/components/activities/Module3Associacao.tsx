import { useEffect, useState } from 'react';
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

const GOLDEN_EXPLORE_IDS = ['unidade', 'dezena', 'centena', 'milhar'] as const;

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
  const [viewedIds, setViewedIds] = useState<string[]>(
    faseId === 'dourado-exploracao' ? ['unidade'] : []
  );
  const [arPlaced, setArPlaced] = useState(modoVisual !== 'webar');

  useEffect(() => {
    if (faseId === 'dourado-exploracao') {
      setActiveId('unidade');
      setViewedIds(['unidade']);
    }
  }, [faseId, round]);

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
    const allViewed = GOLDEN_EXPLORE_IDS.every((id) => viewedIds.includes(id));

    function handleSelectGoldenItem(id: string) {
      setActiveId(id);
      setViewedIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
    }

    const hudElement = (
      <BottomHud
        slots={slots}
        activeSlotId={activeId}
        floating={modoVisual !== 'webar'}
        celebrating={allViewed}
        onContinue={onRoundComplete}
        onSelectSlot={handleSelectGoldenItem}
      />
    );

    return (
      <div className="flex flex-col justify-between gap-4 flex-1">
        <SensoryStage3D
          modoVisual={modoVisual}
          onExitAr={onExitAr}
          onPlacedChange={setArPlaced}
          arOverlay={hudElement}
        >
          {activeId === 'unidade' && <UnidadeMesh position={[0, 0.3, 0]} scale={1.5} />}
          {activeId === 'dezena' && <DezenaMesh position={[0, 1.3, 0]} />}
          {activeId === 'centena' && <CentenaMesh position={[0, 0.2, 0]} />}
          {activeId === 'milhar' && <MilharMesh position={[0, 1.15, 0]} />}
        </SensoryStage3D>

        {arPlaced && modoVisual !== 'webar' && hudElement}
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
