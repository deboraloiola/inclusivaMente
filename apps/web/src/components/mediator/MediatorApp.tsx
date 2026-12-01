import React, { useEffect, useState } from 'react';
import {
  MODULOS_CATALOGO,
  type EducadorPublico,
  type FasePlanoItem,
  type ModoSensorialVisual,
  type ModuloCatalogo,
  type ModuloPlanoConfig,
  type PerfilAlunoDTO
} from '@inclusivamente/shared';
import { SensoryProvider, useSensory } from '../../context/SensoryContext';
import { OnboardingView } from './OnboardingView';
import { AuthPerfilView } from './AuthPerfilView';
import { HubTrilhasView } from './HubTrilhasView';
import { ActivityRunner } from '../activities/ActivityRunner';
import { ProfileSwitcherModal } from '../modals/ProfileSwitcherModal';
import { SensorySettingsModal } from '../modals/SensorySettingsModal';
import { ThemeModal } from '../modals/ThemeModal';
import { ModuleTutorConfigModal } from '../modals/ModuleTutorConfigModal';
import {
  getActiveFasesSequence,
  loadModuloPlan,
  syncModuloPlansFromRemote
} from '../../lib/modulePlan';
import { flushPendingProgressSync } from '../../lib/progressSync';
import { api } from '../../lib/api';
import {
  getLocalAlunos,
  getSavedAluno,
  isOnboardingDone,
  markOnboardingDone,
  saveSelectedAluno
} from '../../lib/session';

type Screen = 'onboarding' | 'auth-perfil' | 'hub' | 'atividade';

function MediatorContent() {
  const { setAlunoId } = useSensory();
  const [screen, setScreen] = useState<Screen>('onboarding');
  const [educador, setEducador] = useState<EducadorPublico | null>(null);
  const [alunos, setAlunos] = useState<PerfilAlunoDTO[]>([]);
  const [aluno, setAluno] = useState<PerfilAlunoDTO | null>(null);
  const [isTutorMode, setIsTutorMode] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [showThemeModal, setShowThemeModal] = useState(false);
  const [configModulo, setConfigModulo] = useState<ModuloCatalogo | null>(null);
  const [planVersion, setPlanVersion] = useState(0);
  const [activityConfig, setActivityConfig] = useState<{
    modulo: ModuloCatalogo;
    fasesQueue: FasePlanoItem[];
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

  useEffect(() => {
    if (!aluno || aluno.id === 'local-preview') return;
    let cancelled = false;
    void syncModuloPlansFromRemote(aluno.id, MODULOS_CATALOGO).then(() => {
      if (!cancelled) {
        setPlanVersion((v) => v + 1);
      }
    });
    void flushPendingProgressSync();
    return () => {
      cancelled = true;
    };
  }, [aluno?.id]);

  function handleSelectAluno(perfil: PerfilAlunoDTO) {
    setAluno(perfil);
    setAlunoId(perfil.id);
    saveSelectedAluno(perfil);
    setAlunos((prev) => (prev.some((item) => item.id === perfil.id) ? prev : [...prev, perfil]));
    setScreen('hub');
  }

  function handleSwitchAlunoInHub(perfil: PerfilAlunoDTO) {
    setAluno(perfil);
    setAlunoId(perfil.id);
    saveSelectedAluno(perfil);
    setShowProfileModal(false);
  }

  function handleToggleTutorMode() {
    const next = !isTutorMode;
    setIsTutorMode(next);
    if (!next) {
      setShowProfileModal(false);
      setShowSettingsModal(false);
      setShowThemeModal(false);
      setConfigModulo(null);
    }
  }

  function handleSelectModulo(modulo: ModuloCatalogo) {
    if (!aluno) return;
    if (isTutorMode) {
      setConfigModulo(modulo);
      return;
    }
    const plan = loadModuloPlan(aluno.id, modulo);
    const fasesQueue = getActiveFasesSequence(plan);
    setActivityConfig({
      modulo,
      fasesQueue,
      modoVisual: plan.modoVisual
    });
    setScreen('atividade');
  }

  function handleTestSequence(modulo: ModuloCatalogo, plan: ModuloPlanoConfig) {
    setActivityConfig({
      modulo,
      fasesQueue: getActiveFasesSequence(plan),
      modoVisual: plan.modoVisual
    });
    setConfigModulo(null);
    setPlanVersion((v) => v + 1);
    setScreen('atividade');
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
        <>
          <HubTrilhasView
            aluno={aluno}
            isTutorMode={isTutorMode}
            planVersion={planVersion}
            onSelectModulo={handleSelectModulo}
            onOpenProfileSwitcher={() => {
              if (isTutorMode) setShowProfileModal(true);
            }}
            onOpenSettings={() => {
              if (isTutorMode) setShowSettingsModal(true);
            }}
            onOpenThemeModal={() => {
              if (isTutorMode) setShowThemeModal(true);
            }}
            onToggleTutorMode={handleToggleTutorMode}
          />

          <ProfileSwitcherModal
            open={isTutorMode && showProfileModal}
            onClose={() => setShowProfileModal(false)}
            alunos={alunos}
            activeAlunoId={aluno.id}
            onSelectAluno={handleSwitchAlunoInHub}
            onCreateNew={() => {
              setShowProfileModal(false);
              setScreen('auth-perfil');
            }}
          />

          <SensorySettingsModal
            open={isTutorMode && showSettingsModal}
            onClose={() => setShowSettingsModal(false)}
          />

          <ThemeModal
            open={isTutorMode && showThemeModal}
            onClose={() => setShowThemeModal(false)}
          />

          <ModuleTutorConfigModal
            open={isTutorMode && configModulo !== null}
            onClose={() => {
              setConfigModulo(null);
              setPlanVersion((v) => v + 1);
            }}
            alunoId={aluno.id}
            modulo={configModulo}
            onTestSequence={handleTestSequence}
          />
        </>
      )}

      {screen === 'atividade' && aluno && activityConfig && (
        <ActivityRunner
          aluno={aluno}
          modulo={activityConfig.modulo}
          fasesQueue={activityConfig.fasesQueue}
          initialModoVisual={activityConfig.modoVisual}
          onExit={() => setScreen('hub')}
        />
      )}
    </>
  );
}

export function MediatorApp() {
  return (
    <SensoryProvider>
      <MediatorContent />
    </SensoryProvider>
  );
}
