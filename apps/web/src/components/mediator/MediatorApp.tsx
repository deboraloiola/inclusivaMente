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
import { getArVeilOpaque, subscribeArVeil } from '../../lib/xrSession';
import { checkWebArSupport } from '../../lib/xrSupport';
import { ProfileSwitcherModal } from '../modals/ProfileSwitcherModal';
import { SensorySettingsModal } from '../modals/SensorySettingsModal';
import { ThemeModal } from '../modals/ThemeModal';
import { ModuleTutorConfigModal } from '../modals/ModuleTutorConfigModal';
import { PhasePickerModal } from '../modals/PhasePickerModal';
import { PerformanceDashboardModal } from '../modals/PerformanceDashboardModal';
import { AchievementsModal } from '../modals/AchievementsModal';
import { AccountSettingsModal } from '../modals/AccountSettingsModal';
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
  removeLocalAluno,
  saveLocalAluno,
  saveSelectedAluno
} from '../../lib/session';

type Screen = 'onboarding' | 'auth-perfil' | 'hub' | 'atividade';

function MediatorContent() {
  const { setAlunoId } = useSensory();
  const [screen, setScreen] = useState<Screen>('onboarding');
  const [authInitialStep, setAuthInitialStep] = useState<'auth' | 'select-aluno' | undefined>(undefined);
  const [educador, setEducador] = useState<EducadorPublico | null>(null);
  const [alunos, setAlunos] = useState<PerfilAlunoDTO[]>([]);
  const [aluno, setAluno] = useState<PerfilAlunoDTO | null>(null);
  const [isTutorMode, setIsTutorMode] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [showThemeModal, setShowThemeModal] = useState(false);
  const [showPerformanceModal, setShowPerformanceModal] = useState(false);
  const [showAchievementsModal, setShowAchievementsModal] = useState(false);
  const [showAccountModal, setShowAccountModal] = useState(false);
  const [configModulo, setConfigModulo] = useState<ModuloCatalogo | null>(null);
  const [planVersion, setPlanVersion] = useState(0);
  const [pickerConfig, setPickerConfig] = useState<{
    modulo: ModuloCatalogo;
    fasesQueue: FasePlanoItem[];
    modoVisual: ModoSensorialVisual;
  } | null>(null);
  const [activityConfig, setActivityConfig] = useState<{
    modulo: ModuloCatalogo;
    fasesQueue: FasePlanoItem[];
    modoVisual: ModoSensorialVisual;
    initialFaseIndex?: number;
  } | null>(null);

  useEffect(() => {
    void checkWebArSupport();
  }, []);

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
      setShowPerformanceModal(false);
      setShowAccountModal(false);
      setConfigModulo(null);
    }
  }

  function handleUpdateAluno(updated: PerfilAlunoDTO) {
    setAlunos((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
    saveLocalAluno(updated);
    if (aluno?.id === updated.id) {
      setAluno(updated);
      saveSelectedAluno(updated);
    }
  }

  function handleDeleteAluno(deletedId: string) {
    removeLocalAluno(deletedId);
    setAlunos((prev) => {
      const remaining = prev.filter((item) => item.id !== deletedId);
      if (aluno?.id === deletedId) {
        const nextAluno = remaining[0] ?? null;
        setAluno(nextAluno);
        setAlunoId(nextAluno?.id ?? null);
        saveSelectedAluno(nextAluno);
        if (!nextAluno) {
          setShowProfileModal(false);
          setScreen('auth-perfil');
        }
      }
      return remaining;
    });
  }

  function handleSelectModulo(modulo: ModuloCatalogo) {
    if (!aluno) return;
    if (isTutorMode) {
      setConfigModulo(modulo);
      return;
    }
    const plan = loadModuloPlan(aluno.id, modulo);
    const fasesQueue = getActiveFasesSequence(plan);
    if (fasesQueue.length <= 1) {
      setActivityConfig({
        modulo,
        fasesQueue,
        modoVisual: plan.modoVisual,
        initialFaseIndex: 0
      });
      setScreen('atividade');
      return;
    }
    setPickerConfig({
      modulo,
      fasesQueue,
      modoVisual: plan.modoVisual
    });
  }

  function handleSelectFaseFromPicker(faseIndex: number) {
    if (!pickerConfig) return;
    setActivityConfig({
      modulo: pickerConfig.modulo,
      fasesQueue: pickerConfig.fasesQueue,
      modoVisual: pickerConfig.modoVisual,
      initialFaseIndex: faseIndex
    });
    setPickerConfig(null);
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
            setAuthInitialStep(educador ? 'select-aluno' : 'auth');
            setScreen('auth-perfil');
          }}
        />
      )}

      {screen === 'auth-perfil' && (
        <AuthPerfilView
          initialEducador={educador}
          initialAlunos={alunos}
          selectedAlunoId={aluno?.id ?? null}
          initialStep={authInitialStep}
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
            hasEducador={educador !== null}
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
            onOpenPerformance={() => {
              if (isTutorMode) setShowPerformanceModal(true);
            }}
            onOpenAchievements={() => {
              setShowAchievementsModal(true);
            }}
            onOpenAccountSettings={() => {
              if (isTutorMode && educador) setShowAccountModal(true);
            }}
            onLogoutTutor={() => {
              void api.logout().catch(() => {});
              setEducador(null);
              setAluno(null);
              setAlunoId(null);
              saveSelectedAluno(null);
              setIsTutorMode(false);
              setShowAccountModal(false);
              setAuthInitialStep('auth');
              setScreen('auth-perfil');
            }}
            onOpenAuth={() => {
              setIsTutorMode(false);
              setAuthInitialStep('auth');
              setScreen('auth-perfil');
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
              setAuthInitialStep('select-aluno');
              setScreen('auth-perfil');
            }}
            onUpdateAluno={handleUpdateAluno}
            onDeleteAluno={handleDeleteAluno}
          />

          <SensorySettingsModal
            open={isTutorMode && showSettingsModal}
            onClose={() => setShowSettingsModal(false)}
          />

          <ThemeModal
            open={isTutorMode && showThemeModal}
            onClose={() => setShowThemeModal(false)}
          />

          <PerformanceDashboardModal
            open={isTutorMode && showPerformanceModal}
            aluno={aluno}
            onClose={() => setShowPerformanceModal(false)}
          />

          <AchievementsModal
            open={showAchievementsModal}
            aluno={aluno}
            onClose={() => setShowAchievementsModal(false)}
          />

          <AccountSettingsModal
            open={isTutorMode && showAccountModal}
            educador={educador}
            onUpdated={(updatedEducador) => setEducador(updatedEducador)}
            onDeleted={() => {
              for (const item of alunos) {
                removeLocalAluno(item.id);
              }
              setEducador(null);
              setAlunos([]);
              setAluno(null);
              setAlunoId(null);
              saveSelectedAluno(null);
              setIsTutorMode(false);
              setShowAccountModal(false);
              setScreen('auth-perfil');
            }}
            onClose={() => setShowAccountModal(false)}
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
          <PhasePickerModal
            open={!isTutorMode && pickerConfig !== null}
            onClose={() => setPickerConfig(null)}
            alunoId={aluno.id}
            modulo={pickerConfig?.modulo ?? null}
            fasesQueue={pickerConfig?.fasesQueue ?? []}
            modoVisual={pickerConfig?.modoVisual ?? 'mesa-3d'}
            onSelectFase={handleSelectFaseFromPicker}
          />
        </>
      )}

      {screen === 'atividade' && aluno && activityConfig && (
        <ActivityRunner
          aluno={aluno}
          modulo={activityConfig.modulo}
          fasesQueue={activityConfig.fasesQueue}
          initialFaseIndex={activityConfig.initialFaseIndex}
          initialModoVisual={activityConfig.modoVisual}
          onExit={() => setScreen('hub')}
        />
      )}
    </>
  );
}

function ArTransitionVeil() {
  const [opaque, setOpaque] = useState(() => getArVeilOpaque());

  useEffect(() => {
    setOpaque(getArVeilOpaque());
    return subscribeArVeil(setOpaque);
  }, []);

  return (
    <div
      aria-hidden="true"
      className={`fixed inset-0 z-[120] bg-[#16181D] pointer-events-none transition-opacity duration-300 ease-out ${
        opaque ? 'opacity-100' : 'opacity-0'
      }`}
    />
  );
}

export function MediatorApp() {
  return (
    <SensoryProvider>
      <MediatorContent />
      <ArTransitionVeil />
    </SensoryProvider>
  );
}
