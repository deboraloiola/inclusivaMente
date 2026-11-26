import React, { useState } from 'react';
import type { ModoSensorialVisual, ModuloCatalogo, PerfilAlunoDTO } from '@inclusivamente/shared';
import { SensoryProvider } from '../../context/SensoryContext';
import { OnboardingView } from './OnboardingView';
import { AuthPerfilView } from './AuthPerfilView';
import { HubTrilhasView } from './HubTrilhasView';
import { PreparacaoView } from './PreparacaoView';
import { TutorPanelView } from './TutorPanelView';
import { ActivityRunner } from '../activities/ActivityRunner';

type Screen = 'onboarding' | 'auth-perfil' | 'hub' | 'preparacao' | 'tutor' | 'atividade';

export function MediatorApp() {
  const [screen, setScreen] = useState<Screen>('onboarding');
  const [aluno, setAluno] = useState<PerfilAlunoDTO | null>(null);
  const [selectedModulo, setSelectedModulo] = useState<ModuloCatalogo | null>(null);
  const [activityConfig, setActivityConfig] = useState<{
    faseId: string;
    subetapa: string;
    modoVisual: ModoSensorialVisual;
  } | null>(null);

  return (
    <SensoryProvider>
      {screen === 'onboarding' && (
        <OnboardingView onFinish={() => setScreen('auth-perfil')} />
      )}

      {screen === 'auth-perfil' && (
        <AuthPerfilView
          onBack={() => setScreen('onboarding')}
          onSelectAluno={(perfil) => {
            setAluno(perfil);
            setScreen('hub');
          }}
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
    </SensoryProvider>
  );
}
