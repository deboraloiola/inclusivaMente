import { useEffect, useMemo, useState } from 'react';
import type {
  FasePlanoItem,
  ModoSensorialVisual,
  ModuloCatalogo,
  PerfilAlunoDTO
} from '@inclusivamente/shared';
import { ActivityShell } from './ActivityShell';
import { CelebrationView } from './CelebrationView';
import { Module0Seriacao } from './Module0Seriacao';
import { Module1Numeros } from './Module1Numeros';
import { Module2Sequencia } from './Module2Sequencia';
import { Module3Associacao } from './Module3Associacao';
import { Module4Decimal } from './Module4Decimal';
import { Module5Operacoes } from './Module5Operacoes';
import { Module6Geometria } from './Module6Geometria';
import { api } from '../../lib/api';
import { getModule1TotalRounds } from '../../lib/module1Levels';
import { getSaposTotalRounds, isSaposPhase } from '../../lib/saposLevels';

interface ActivityRunnerProps {
  aluno: PerfilAlunoDTO;
  modulo: ModuloCatalogo;
  fasesQueue: FasePlanoItem[];
  initialModoVisual: ModoSensorialVisual;
  onExit: () => void;
}

function getPrompt(moduloId: string, faseId: string): string {
  if (moduloId === 'seriacao') {
    if (faseId === 'seriacao-sim-nao') {
      return 'Os cilindros estão em ordem do menor para o maior?';
    }
    return 'Organize os cilindros do menor para o maior';
  }
  if (moduloId === 'numeros-associacao') {
    return faseId === 'numeros-combinacoes'
      ? 'Combine cada peça na janela igual'
      : 'Combine o número e as bolinhas na janela igual';
  }
  if (moduloId === 'contagem-sequencia') return 'Qual número completa a sequência?';
  if (moduloId === 'associacao-um-para-um') {
    if (faseId === 'dourado-exploracao') return 'Toque nas peças para conhecer o Material Dourado';
    if (faseId === 'cachorros-casinha' || faseId === 'casinha-nivel-1') {
      return 'Coloque os cachorros na casinha';
    }
    if (faseId === 'casinha-nivel-2') {
      return 'Coloque os cachorros e os gatos na casinha';
    }
    if (faseId === 'casinha-nivel-3') {
      return 'Coloque os cachorros, os gatos e as galinhas na casinha';
    }
    if (
      faseId === 'estrelas-ten-frame' ||
      faseId === 'estrelas-nivel-1' ||
      faseId === 'estrelas-nivel-2'
    ) {
      return 'Quantas estrelas você vê?';
    }
    return 'Quantos sapos você vê?';
  }
  if (moduloId === 'sistema-decimal') {
    if (faseId === 'decimal-abaco') return 'Monte o número no ábaco';
    if (faseId === 'decimal-cilindros' || faseId.startsWith('decimal-ordem-')) {
      return 'Ordene os números do menor para o maior';
    }
    return 'Monte o número com o Material Dourado';
  }
  if (moduloId === 'operacoes') return 'Qual é o resultado?';
  if (moduloId === 'geometria-espacial') {
    return faseId === 'geometria-planificacao'
      ? 'Deslize o controle para abrir e fechar o sólido'
      : 'Explore as faces, arestas e vértices do sólido';
  }
  return 'Vamos praticar';
}

export function ActivityRunner({
  aluno,
  modulo,
  fasesQueue,
  initialModoVisual,
  onExit
}: ActivityRunnerProps) {
  const effectiveQueue = useMemo<FasePlanoItem[]>(() => {
    const activeFases = fasesQueue.filter((item) => item.ativa);
    if (activeFases.length > 0) return activeFases;
    const firstFase = modulo.fases[0];
    if (!firstFase) return [];
    return [
      {
        faseId: firstFase.id,
        ativa: true,
        subetapa: firstFase.subetapas?.[0] ?? ''
      }
    ];
  }, [fasesQueue, modulo.fases]);

  const queueKey = useMemo(
    () => `${modulo.id}:${effectiveQueue.map((item) => `${item.faseId}:${item.subetapa}`).join('|')}`,
    [modulo.id, effectiveQueue]
  );

  const [faseIndex, setFaseIndex] = useState(0);
  const [round, setRound] = useState(0);
  const [sessionSeed, setSessionSeed] = useState(1);
  const [celebrating, setCelebrating] = useState(false);
  const [hint, setHint] = useState('');
  const [modoVisual, setModoVisual] = useState<ModoSensorialVisual>(initialModoVisual);

  useEffect(() => {
    setFaseIndex(0);
    setRound(0);
    setCelebrating(false);
    setHint('');
  }, [queueKey]);

  useEffect(() => {
    setModoVisual(initialModoVisual);
  }, [initialModoVisual]);

  const currentItem = effectiveQueue[faseIndex] ?? effectiveQueue[0];
  const faseId = currentItem?.faseId ?? modulo.fases[0]?.id ?? '';
  const subetapa = currentItem?.subetapa ?? modulo.fases[0]?.subetapas?.[0] ?? '';
  const totalRounds =
    modulo.id === 'numeros-associacao'
      ? getModule1TotalRounds(faseId)
      : modulo.id === 'associacao-um-para-um' && isSaposPhase(faseId)
        ? getSaposTotalRounds(faseId)
        : 3;

  function persistProgress(
    targetFaseId: string,
    targetSubetapa: string,
    nextRound: number,
    isDone: boolean
  ) {
    const key = `inclusivamente_progress_${aluno.id}`;
    try {
      const existing = JSON.parse(localStorage.getItem(key) ?? '{}') as Record<string, unknown>;
      existing[`${modulo.id}:${targetFaseId}`] = {
        subetapa: targetSubetapa,
        exemplosConcluidos: nextRound,
        concluido: isDone,
        atualizadoEm: new Date().toISOString()
      };
      localStorage.setItem(key, JSON.stringify(existing));
    } catch {
    }
    if (aluno.id !== 'local-preview') {
      void api
        .saveProgresso({
          alunoId: aluno.id,
          moduloId: modulo.id,
          faseId: targetFaseId,
          exemplosConcluidos: nextRound,
          concluido: isDone
        })
        .catch(() => {});
    }
  }

  function handleRoundComplete() {
    const next = round + 1;
    setHint('');
    if (next >= totalRounds) {
      persistProgress(faseId, subetapa, totalRounds, true);
      if (faseIndex + 1 < effectiveQueue.length) {
        setFaseIndex((prev) => prev + 1);
        setRound(0);
        return;
      }
      setCelebrating(true);
      return;
    }
    persistProgress(faseId, subetapa, next, false);
    setRound(next);
  }

  if (celebrating) {
    return (
      <CelebrationView
        moduloTitulo={modulo.titulo}
        onRepeat={() => {
          setFaseIndex(0);
          setRound(0);
          setSessionSeed((prev) => prev + 1);
          setCelebrating(false);
          setHint('');
        }}
        onBackToHub={onExit}
      />
    );
  }

  const prompt = getPrompt(modulo.id, faseId);
  const seriacaoComCor = currentItem?.comCor ?? true;

  return (
    <ActivityShell
      prompt={prompt}
      round={round}
      totalRounds={totalRounds}
      hint={hint}
      onExit={onExit}
    >
      {modulo.id === 'seriacao' && (
        <Module0Seriacao
          key={`${faseId}-${seriacaoComCor}-${round}`}
          faseId={faseId}
          comCor={seriacaoComCor}
          round={round}
          modoVisual={modoVisual}
          onExitAr={() => setModoVisual('mesa-3d')}
          onHint={setHint}
          onRoundComplete={handleRoundComplete}
        />
      )}

      {modulo.id === 'numeros-associacao' && (
        <Module1Numeros
          key={`${faseId}-${sessionSeed}-${round}`}
          faseId={faseId}
          round={round}
          sessionSeed={sessionSeed}
          onHint={setHint}
          onRoundComplete={handleRoundComplete}
        />
      )}

      {modulo.id === 'contagem-sequencia' && (
        <Module2Sequencia
          key={`${faseId}-${subetapa}-${round}`}
          faseId={faseId}
          subetapa={subetapa}
          round={round}
          onHint={setHint}
          onRoundComplete={handleRoundComplete}
        />
      )}

      {modulo.id === 'associacao-um-para-um' && (
        <Module3Associacao
          key={`${faseId}-${subetapa}-${sessionSeed}-${round}`}
          faseId={faseId}
          subetapa={subetapa}
          round={round}
          sessionSeed={sessionSeed}
          modoVisual={modoVisual}
          onExitAr={() => setModoVisual('mesa-3d')}
          onHint={setHint}
          onRoundComplete={handleRoundComplete}
        />
      )}

      {modulo.id === 'sistema-decimal' && (
        <Module4Decimal
          key={`${faseId}-${subetapa}-${round}`}
          faseId={faseId}
          subetapa={subetapa}
          round={round}
          modoVisual={modoVisual}
          onExitAr={() => setModoVisual('mesa-3d')}
          onHint={setHint}
          onRoundComplete={handleRoundComplete}
        />
      )}

      {modulo.id === 'operacoes' && (
        <Module5Operacoes
          key={`${faseId}-${subetapa}-${round}`}
          faseId={faseId}
          subetapa={subetapa}
          round={round}
          onHint={setHint}
          onRoundComplete={handleRoundComplete}
        />
      )}

      {modulo.id === 'geometria-espacial' && (
        <Module6Geometria
          key={`${faseId}-${round}`}
          faseId={faseId}
          round={round}
          modoVisual={modoVisual}
          onExitAr={() => setModoVisual('mesa-3d')}
          onHint={setHint}
          onRoundComplete={handleRoundComplete}
        />
      )}
    </ActivityShell>
  );
}
