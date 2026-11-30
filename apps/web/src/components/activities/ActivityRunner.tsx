import React, { useState } from 'react';
import type { ModoSensorialVisual, ModuloCatalogo, PerfilAlunoDTO } from '@inclusivamente/shared';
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

interface ActivityRunnerProps {
  aluno: PerfilAlunoDTO;
  modulo: ModuloCatalogo;
  faseId: string;
  subetapa: string;
  initialModoVisual: ModoSensorialVisual;
  onExit: () => void;
}

function getPrompt(moduloId: string, faseId: string): string {
  if (moduloId === 'seriacao') return 'Organize os cilindros do menor para o maior';
  if (moduloId === 'numeros-associacao') {
    return faseId === 'numeros-combinacoes'
      ? 'Combine cada peça na janela igual'
      : 'Combine o número e as bolinhas na janela igual';
  }
  if (moduloId === 'contagem-sequencia') return 'Qual bloquinho vem aqui?';
  if (moduloId === 'associacao-um-para-um') {
    if (faseId === 'dourado-exploracao') return 'Toque nas peças para conhecer o Material Dourado';
    if (faseId === 'cachorros-casinha') return 'Coloque os cachorros na casinha';
    if (faseId === 'estrelas-ten-frame') return 'Quantas estrelas você vê no quadro?';
    return 'Quantos sapos você vê?';
  }
  if (moduloId === 'sistema-decimal') {
    if (faseId === 'decimal-abaco') return 'Monte o número no ábaco';
    if (faseId === 'decimal-cilindros') return 'Ordene os cilindros pelo valor';
    return 'Monte o número com o Material Dourado';
  }
  if (moduloId === 'operacoes') return 'Qual é o resultado?';
  if (moduloId === 'geometria-espacial') {
    return faseId === 'geometria-planificacao'
      ? 'Deslize o controle para abrir e fechar o sólido'
      : 'Quantas faces tem este sólido?';
  }
  return 'Vamos praticar';
}

export function ActivityRunner({
  aluno,
  modulo,
  faseId,
  subetapa,
  initialModoVisual,
  onExit
}: ActivityRunnerProps) {
  const [round, setRound] = useState(0);
  const [completed, setCompleted] = useState(false);
  const [hint, setHint] = useState('');
  const [modoVisual, setModoVisual] = useState<ModoSensorialVisual>(initialModoVisual);

  function persistProgress(nextRound: number, isDone: boolean) {
    const key = `inclusivamente_progress_${aluno.id}`;
    try {
      const existing = JSON.parse(localStorage.getItem(key) ?? '{}') as Record<string, unknown>;
      existing[`${modulo.id}:${faseId}`] = {
        exemplosConcluidos: nextRound,
        concluido: isDone,
        atualizadoEm: new Date().toISOString()
      };
      localStorage.setItem(key, JSON.stringify(existing));
    } catch {
      return;
    }
    if (aluno.id !== 'local-preview') {
      void api
        .saveProgresso({
          alunoId: aluno.id,
          moduloId: modulo.id,
          faseId,
          exemplosConcluidos: nextRound,
          concluido: isDone
        })
        .catch(() => {});
    }
  }

  function handleRoundComplete() {
    const next = round + 1;
    setHint('');
    if (next >= 3) {
      persistProgress(3, true);
      setCompleted(true);
      return;
    }
    persistProgress(next, false);
    setRound(next);
  }

  if (completed) {
    return (
      <CelebrationView
        moduloTitulo={modulo.titulo}
        onRepeat={() => {
          setRound(0);
          setCompleted(false);
          setHint('');
        }}
        onBackToHub={onExit}
      />
    );
  }

  const prompt = getPrompt(modulo.id, faseId);

  return (
    <ActivityShell prompt={prompt} round={round} hint={hint} onExit={onExit}>
      {modulo.id === 'seriacao' && (
        <Module0Seriacao
          key={round}
          round={round}
          modoVisual={modoVisual}
          onExitAr={() => setModoVisual('mesa-3d')}
          onExitVr={() => setModoVisual('mesa-3d')}
          onHint={setHint}
          onRoundComplete={handleRoundComplete}
        />
      )}

      {modulo.id === 'numeros-associacao' && (
        <Module1Numeros
          key={`${faseId}-${round}`}
          faseId={faseId}
          round={round}
          onHint={setHint}
          onRoundComplete={handleRoundComplete}
        />
      )}

      {modulo.id === 'contagem-sequencia' && (
        <Module2Sequencia
          key={`${subetapa}-${round}`}
          subetapa={subetapa}
          round={round}
          onHint={setHint}
          onRoundComplete={handleRoundComplete}
        />
      )}

      {modulo.id === 'associacao-um-para-um' && (
        <Module3Associacao
          key={`${faseId}-${subetapa}-${round}`}
          faseId={faseId}
          subetapa={subetapa}
          round={round}
          modoVisual={modoVisual}
          onExitAr={() => setModoVisual('mesa-3d')}
          onExitVr={() => setModoVisual('mesa-3d')}
          onHint={setHint}
          onRoundComplete={handleRoundComplete}
        />
      )}

      {modulo.id === 'sistema-decimal' && (
        <Module4Decimal
          key={`${faseId}-${round}`}
          faseId={faseId}
          subetapa={subetapa}
          round={round}
          modoVisual={modoVisual}
          onExitAr={() => setModoVisual('mesa-3d')}
          onExitVr={() => setModoVisual('mesa-3d')}
          onHint={setHint}
          onRoundComplete={handleRoundComplete}
        />
      )}

      {modulo.id === 'operacoes' && (
        <Module5Operacoes
          key={`${subetapa}-${round}`}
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
          onExitVr={() => setModoVisual('mesa-3d')}
          onHint={setHint}
          onRoundComplete={handleRoundComplete}
        />
      )}
    </ActivityShell>
  );
}
