import React, { useEffect, useState } from 'react';
import type {
  EducadorPublico,
  ModoSensorialVisual,
  ModuloCatalogo,
  PerfilAlunoDTO
} from '@inclusivamente/shared';
import { SensoryProvider, useSensory } from '../../context/SensoryContext';
import { SharedCanvasProvider } from '../three/SharedCanvasProvider';
import { OnboardingView } from './OnboardingView';
import { AuthPerfilView } from './AuthPerfilView';
import { HubTrilhasView } from './HubTrilhasView';
import { PreparacaoView } from './PreparacaoView';
import { TutorPanelView } from './TutorPanelView';
import { ActivityRunner } from '../activities/ActivityRunner';
import { api } from '../../lib/api';
import {
  getLocalAlunos,
  getSavedAluno,
  isOnboardingDone,
  markOnboardingDone,
  saveSelectedAluno
} from '../../lib/session';

type Screen = 'onboarding' | 'auth-perfil' | 'hub' | 'preparacao' | 'tutor' | 'atividade';

function MediatorContent() {
  const { setAlunoId } = useSensory();
  const [screen, setScreen] = useState<Screen>('onboarding');
  const [educador, setEducador] = useState<EducadorPublico | null>(null);
  const [alunos, setAlunos] = useState<PerfilAlunoDTO[]>([]);
  const [aluno, setAluno] = useState<PerfilAlunoDTO | null>(null);
  const [selectedModulo, setSelectedModulo] = useState<ModuloCatalogo | null>(null);
  const [activityConfig, setActivityConfig] = useState<{
    faseId: string;
    subetapa: string;
    modoVisual: ModoSensorialVisual;
  } | null>(null);

  useEffect(() => {
    const savedAluno = getSavedAluno();
    const localList = getLocalAlunos();
    if (localList.length > 0) setAlunos(localList);

    if (savedAluno) {
      setAluno(savedAluno);
      setAlunoId(savedAluno.id);
      setScreen('hub');
    } else if (isOnboardingDone()) {
      setScreen('auth-perfil');
    }

    async function hydrateRemote() {
      try {
        const meRes = await api.me();
        setEducador(meRes.educador);
        const listRes = await api.listAlunos();
        setAlunos(listRes.alunos);
        if (savedAluno) {
          const match = listRes.alunos.find((a) => a.id === savedAluno.id);
          if (match) {
            setAluno(match);
            setAlunoId(match.id);
          }
        }
      } catch {
        return;
      }
    }

    void hydrateRemote();
  }, [setAlunoId]);

  function handleSelectAluno(perfil: PerfilAlunoDTO) {
    setAluno(perfil);
    setAlunoId(perfil.id);
    saveSelectedAluno(perfil);
    setScreen('hub');
  }

  return (
    <>
      {screen === 'onboarding' && (
        <OnboardingView
          onFinish={() => {
            markOnboardingDone();
            setScreen('auth-perfil');
          }}
        />
      )}

      {screen === 'auth-perfil' && (
        <AuthPerfilView
          initialEducador={educador}
          initialAlunos={alunos}
          selectedAlunoId={aluno?.id ?? null}
          onBack={() => setScreen('onboarding')}
          onAuthenticated={(loggedEducador, fetchedAlunos) => {
            setEducador(loggedEducador);
            setAlunos(fetchedAlunos);
          }}
          onLogout={() => {
            setEducador(null);
            setAluno(null);
            setAlunoId(null);
            saveSelectedAluno(null);
          }}
          onSelectAluno={handleSelectAluno}
        />
      )}

      {screen === 'hub' && aluno && (
        <HubTrilhasView
          aluno={aluno}
          onChangePerfil={() => setScreen('auth-perfil')}
          onOpenTutor={() => setScreen('tutor')}
          onSelectModulo={(mod) => {
            setSelectedModulo(mod);
            setScreen('preparacao');
          }}
        />
      )}

      {screen === 'preparacao' && selectedModulo && (
        <PreparacaoView
          modulo={selectedModulo}
          onBack={() => setScreen('hub')}
          onStartActivity={(config) => {
            setActivityConfig(config);
            setScreen('atividade');
          }}
        />
      )}

      {screen === 'atividade' && aluno && selectedModulo && activityConfig && (
        <ActivityRunner
          aluno={aluno}
          modulo={selectedModulo}
          faseId={activityConfig.faseId}
          subetapa={activityConfig.subetapa}
          initialModoVisual={activityConfig.modoVisual}
          onExit={() => setScreen('hub')}
        />
      )}

      {screen === 'tutor' && aluno && (
        <TutorPanelView
          aluno={aluno}
          onBack={() => setScreen('hub')}
        />
      )}
    </>
  );
}

export function MediatorApp() {
  return (
    <SensoryProvider>
      <SharedCanvasProvider>
        <MediatorContent />
      </SharedCanvasProvider>
    </SensoryProvider>
  );
}
