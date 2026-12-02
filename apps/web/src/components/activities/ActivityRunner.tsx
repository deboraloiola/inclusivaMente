import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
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
import { getCasinhaInstruction } from './CasinhaAnimaisActivity';
import { Module4Decimal, getDecimalPrompt } from './Module4Decimal';
import { Module5Operacoes } from './Module5Operacoes';
import { Module6Geometria } from './Module6Geometria';
import { api } from '../../lib/api';
import { faseSupports3dAr } from '../../lib/modulePlan';
import { enqueueProgressSync, readLocalProgressCache } from '../../lib/progressSync';
import { getModule1TotalRounds } from '../../lib/module1Levels';
import {
  getNumberTracingTotalRounds,
  isNumberTracingPhase
} from '../../lib/numberTracePaths';
import { getSaposTotalRounds, isSaposPhase } from '../../lib/saposLevels';
import { endSharedAr, runSmoothArExit } from '../../lib/xrSession';

interface ActivityRunnerProps {
  aluno: PerfilAlunoDTO;
  modulo: ModuloCatalogo;
  fasesQueue: FasePlanoItem[];
  initialFaseIndex?: number;
  initialModoVisual: ModoSensorialVisual;
  onExit: () => void;
}

function getPrompt(moduloId: string, faseId: string, round: number): string {
  if (moduloId === 'seriacao') {
    if (faseId === 'seriacao-sim-nao') {
      return 'Os cilindros estão em ordem do menor para o maior?';
    }
    return 'Organize os cilindros do menor para o maior';
  }
  if (moduloId === 'numeros-associacao') {
    if (faseId === 'numeros-tracar-1' || faseId === 'numeros-tracar-2') {
      return 'Desenhe o número seguindo os pontinhos verdes';
    }
    if (faseId === 'numeros-nivel-1') {
      return 'Combine os números que são iguais';
    }
    if (faseId === 'numeros-nivel-2' || faseId === 'numeros-nivel-3') {
      return 'Combine os números e as bolinhas iguais';
    }
    return 'Combine as peças iguais';
  }
  if (moduloId === 'contagem-sequencia') {
    if (faseId === 'minhoca-crescente') {
      return 'Ordene os números do menor para o maior, da cabeça para a cauda';
    }
    if (faseId === 'minhoca-decrescente') {
      return 'Minhoquinha virada! Ordene os números de forma decrescente';
    }
    return 'Qual número completa a sequência?';
  }
  if (moduloId === 'associacao-um-para-um') {
    if (faseId === 'dourado-exploracao') return 'Analise os 4 itens do Material Dourado para avançar';
    if (faseId === 'cachorros-casinha' || faseId.startsWith('casinha-nivel-')) {
      return getCasinhaInstruction(faseId, round);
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
    if (faseId === 'decimal-cilindros' || faseId.startsWith('decimal-ordem-')) {
      return 'Ordene os números do menor para o maior';
    }
    return getDecimalPrompt(faseId, round);
  }
  if (moduloId === 'operacoes') return 'Qual é o resultado?';
  if (moduloId === 'geometria-espacial') {
    if (faseId === 'geometria-figuras-2d') {
      return 'Qual figura plana é esta?';
    }
    return faseId === 'geometria-planificacao'
      ? 'Deslize o controle para abrir e fechar o sólido'
      : 'Explore as faces, arestas e vértices do sólido';
  }
  return 'Vamos praticar';
}

function computeInitialFaseIndex(
  alunoId: string,
  moduloId: string,
  queue: FasePlanoItem[]
): number {
  if (queue.length === 0) return 0;
  const progress = readLocalProgressCache(alunoId);
  const firstIncomplete = queue.findIndex(
    (item) => !progress[`${moduloId}:${item.faseId}`]?.concluido
  );
  return firstIncomplete >= 0 ? firstIncomplete : 0;
}

export function ActivityRunner({
  aluno,
  modulo,
  fasesQueue,
  initialFaseIndex,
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
    () => `${aluno.id}:${modulo.id}:${effectiveQueue.map((item) => `${item.faseId}:${item.subetapa}`).join('|')}`,
    [aluno.id, modulo.id, effectiveQueue]
  );

  const resolveStartIndex = () => {
    if (
      typeof initialFaseIndex === 'number' &&
      initialFaseIndex >= 0 &&
      initialFaseIndex < effectiveQueue.length
    ) {
      return initialFaseIndex;
    }
    return computeInitialFaseIndex(aluno.id, modulo.id, effectiveQueue);
  };

  const [faseIndex, setFaseIndex] = useState(resolveStartIndex);
  const [round, setRound] = useState(0);
  const [sessionSeed, setSessionSeed] = useState(
    () => Math.floor(Math.random() * 100000) + 1
  );
  const [celebrating, setCelebrating] = useState(false);
  const [hint, setHint] = useState('');
  const [modoVisual, setModoVisual] = useState<ModoSensorialVisual>(initialModoVisual);

  const startedAtRef = useRef<number>(Date.now());
  const hintsCountRef = useRef<number>(0);
  const sessaoUsoIdRef = useRef<string | null>(null);
  const sessionEndedRef = useRef<boolean>(false);

  useEffect(() => {
    setFaseIndex(resolveStartIndex());
    setRound(0);
    setCelebrating(false);
    setHint('');
  }, [queueKey, initialFaseIndex]);

  useEffect(() => {
    startedAtRef.current = Date.now();
    hintsCountRef.current = 0;
  }, [faseIndex, round, queueKey]);

  useEffect(() => {
    setModoVisual(initialModoVisual);
  }, [initialModoVisual]);

  const endActiveSession = useCallback(() => {
    if (sessionEndedRef.current) return;
    const sessaoId = sessaoUsoIdRef.current;
    if (!sessaoId) return;
    sessionEndedRef.current = true;
    sessaoUsoIdRef.current = null;
    void api.endSessao(sessaoId).catch(() => {});
  }, []);

  useEffect(() => {
    if (aluno.id === 'local-preview') return;
    let cancelled = false;
    sessionEndedRef.current = false;

    void api
      .startSessao(aluno.id)
      .then((res) => {
        if (cancelled) {
          void api.endSessao(res.sessao.id).catch(() => {});
          return;
        }
        sessaoUsoIdRef.current = res.sessao.id;
      })
      .catch(() => {});

    return () => {
      cancelled = true;
      endActiveSession();
    };
  }, [aluno.id, endActiveSession]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    function handleArFallbackEvent(event: Event) {
      const customEvent = event as CustomEvent<{ modo: 'mesa-3d' | 'webar'; fallback: boolean }>;
      const sessaoUsoId = sessaoUsoIdRef.current;
      if (!sessaoUsoId || !customEvent.detail) return;
      void api
        .logSessaoAr({
          sessaoUsoId,
          modoVisual: customEvent.detail.modo,
          fallbackAcionado: customEvent.detail.fallback
        })
        .catch(() => {});
    }

    window.addEventListener('inclusivamente:ar-fallback', handleArFallbackEvent);
    return () => {
      window.removeEventListener('inclusivamente:ar-fallback', handleArFallbackEvent);
    };
  }, []);

  const handleHint = useCallback((msg: string) => {
    setHint(msg);
    if (msg.trim().length > 0) {
      hintsCountRef.current += 1;
    }
  }, []);

  const handleExit = useCallback(() => {
    void runSmoothArExit(() => {
      endActiveSession();
      onExit();
    });
  }, [endActiveSession, onExit]);

  const currentItem = effectiveQueue[faseIndex] ?? effectiveQueue[0];
  const faseId = currentItem?.faseId ?? modulo.fases[0]?.id ?? '';
  const subetapa = currentItem?.subetapa ?? modulo.fases[0]?.subetapas?.[0] ?? '';
  const currentCatalogFase = modulo.fases.find((item) => item.id === faseId);
  const currentPhaseSupportsAr = currentCatalogFase ? faseSupports3dAr(currentCatalogFase) : false;

  useEffect(() => {
    if (celebrating || !currentPhaseSupportsAr) {
      endSharedAr();
    }
  }, [celebrating, currentPhaseSupportsAr]);

  useEffect(() => {
    return () => {
      endSharedAr();
    };
  }, []);
  const getPhaseTotalRounds = useCallback(
    (targetFaseId: string) => {
      if (modulo.id === 'numeros-associacao') {
        if (isNumberTracingPhase(targetFaseId)) {
          return getNumberTracingTotalRounds(targetFaseId);
        }
        return getModule1TotalRounds(targetFaseId);
      }
      if (modulo.id === 'associacao-um-para-um' && isSaposPhase(targetFaseId)) {
        return getSaposTotalRounds(targetFaseId);
      }
      if (
        targetFaseId === 'dourado-exploracao' ||
        targetFaseId === 'decimal-dourado' ||
        targetFaseId === 'decimal-abaco'
      ) {
        return 1;
      }
      const catalogFase = modulo.fases.find((item) => item.id === targetFaseId);
      if (typeof catalogFase?.exercicios === 'number' && catalogFase.exercicios > 0) {
        return catalogFase.exercicios;
      }
      return 3;
    },
    [modulo.id, modulo.fases]
  );

  const totalRounds = getPhaseTotalRounds(faseId);

  const { moduleStep, moduleTotalSteps } = useMemo(() => {
    let total = 0;
    let before = 0;
    effectiveQueue.forEach((item, idx) => {
      const count = getPhaseTotalRounds(item.faseId);
      total += count;
      if (idx < faseIndex) {
        before += count;
      }
    });
    return {
      moduleStep: before + round + 1,
      moduleTotalSteps: Math.max(1, total)
    };
  }, [effectiveQueue, faseIndex, round, getPhaseTotalRounds]);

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
      const tempoSegundos = Math.max(0, Math.round((Date.now() - startedAtRef.current) / 1000));
      const dicasUsadas = hintsCountRef.current;
      void enqueueProgressSync({
        alunoId: aluno.id,
        moduloId: modulo.id,
        faseId: targetFaseId,
        exemplosConcluidos: nextRound,
        concluido: isDone,
        tentativas: 1,
        tempoSegundos,
        dicasUsadas
      });
    }
  }

  function handleRoundComplete() {
    const next = round + 1;
    setHint('');
    if (next >= totalRounds) {
      persistProgress(faseId, subetapa, totalRounds, true);
      if (faseIndex + 1 < effectiveQueue.length) {
        const nextItem = effectiveQueue[faseIndex + 1];
        const nextCatalogFase = modulo.fases.find((item) => item.id === nextItem?.faseId);
        const nextSupportsAr = nextCatalogFase ? faseSupports3dAr(nextCatalogFase) : false;
        if (currentPhaseSupportsAr && modoVisual === 'webar' && !nextSupportsAr) {
          void runSmoothArExit(() => {
            setFaseIndex((prev) => prev + 1);
            setRound(0);
          });
          return;
        }
        setFaseIndex((prev) => prev + 1);
        setRound(0);
        return;
      }
      if (currentPhaseSupportsAr && modoVisual === 'webar') {
        void runSmoothArExit(() => {
          setCelebrating(true);
        });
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
        onBackToHub={handleExit}
      />
    );
  }

  const prompt = getPrompt(modulo.id, faseId, round);
  const seriacaoComCor = currentItem?.comCor ?? true;
  const isActiveArPhase = currentPhaseSupportsAr && modoVisual === 'webar';
  const defaultShowPrompt =
    modulo.id === 'associacao-um-para-um' && isSaposPhase(faseId) ? false : undefined;

  return (
    <ActivityShell
      prompt={prompt}
      moduleStep={moduleStep}
      moduleTotalSteps={moduleTotalSteps}
      round={round}
      totalRounds={totalRounds}
      hint={hint}
      transitionKey={isActiveArPhase ? undefined : `${faseId}-${round}`}
      defaultShowPrompt={defaultShowPrompt}
      onExit={handleExit}
    >
      {modulo.id === 'seriacao' && (
        <Module0Seriacao
          key={modulo.id}
          faseId={faseId}
          comCor={seriacaoComCor}
          round={round}
          modoVisual={modoVisual}
          onExitAr={handleExit}
          onHint={handleHint}
          onRoundComplete={handleRoundComplete}
        />
      )}

      {modulo.id === 'numeros-associacao' && (
        <Module1Numeros
          key={`${faseId}-${sessionSeed}-${round}`}
          faseId={faseId}
          round={round}
          sessionSeed={sessionSeed}
          onHint={handleHint}
          onRoundComplete={handleRoundComplete}
        />
      )}

      {modulo.id === 'contagem-sequencia' && (
        <Module2Sequencia
          key={`${faseId}-${subetapa}-${sessionSeed}-${round}`}
          faseId={faseId}
          subetapa={subetapa}
          round={round}
          sessionSeed={sessionSeed}
          onHint={handleHint}
          onRoundComplete={handleRoundComplete}
        />
      )}

      {modulo.id === 'associacao-um-para-um' && (
        <Module3Associacao
          key={`${faseId}-${subetapa}-${sessionSeed}`}
          faseId={faseId}
          subetapa={subetapa}
          round={round}
          sessionSeed={sessionSeed}
          modoVisual={modoVisual}
          onExitAr={handleExit}
          onHint={handleHint}
          onRoundComplete={handleRoundComplete}
        />
      )}

      {modulo.id === 'sistema-decimal' && (
        <Module4Decimal
          key={modulo.id}
          faseId={faseId}
          subetapa={subetapa}
          round={round}
          moduleStep={moduleStep}
          moduleTotalSteps={moduleTotalSteps}
          modoVisual={modoVisual}
          onExitAr={handleExit}
          onHint={handleHint}
          onRoundComplete={handleRoundComplete}
        />
      )}

      {modulo.id === 'operacoes' && (
        <Module5Operacoes
          key={`${faseId}-${subetapa}-${round}`}
          faseId={faseId}
          subetapa={subetapa}
          round={round}
          onHint={handleHint}
          onRoundComplete={handleRoundComplete}
        />
      )}

      {modulo.id === 'geometria-espacial' && (
        <Module6Geometria
          key={modulo.id}
          faseId={faseId}
          round={round}
          modoVisual={modoVisual}
          onExitAr={handleExit}
          onHint={handleHint}
          onRoundComplete={handleRoundComplete}
        />
      )}
    </ActivityShell>
  );
}
