import React, { useEffect, useMemo, useRef, useState } from 'react';
import { MODULOS_CATALOGO, type ModuloCatalogo, type PerfilAlunoDTO } from '@inclusivamente/shared';
import { useSensory } from '../../context/SensoryContext';
import { getActiveFasesSequence, loadModuloPlan } from '../../lib/modulePlan';
import {
  hasPendingProgressSync,
  loadRemoteProgressCache,
  readLocalProgressCache,
  type CachedFaseProgress
} from '../../lib/progressSync';
import { AvatarBadge } from '../hud/AvatarBadge';
import { ForwardIcon, SettingsIcon, ShieldIcon, UserSwitchIcon } from '../hud/AppIcons';
import {
  CartoonBadgeCircle,
  CartoonCrayonButton,
  CartoonPaperCard,
  CartoonScribbleModalBox
} from '../cartoon/CartoonCanvas';
import {
  CARTOON_MODULE_STYLES,
  CartoonArrowIcon,
  CartoonGearIcon,
  CartoonModuleDoodle,
  CartoonProfilesIcon,
  CartoonShieldIcon,
  CartoonSquiggleUnderline
} from '../cartoon/CartoonDoodles';
import {
  FLAT_MODULE_STYLES,
  FlatGearIcon,
  FlatModuleIllustration,
  FlatProfilesIcon,
  FlatShieldIcon
} from '../flat/FlatThemeAssets';
import {
  GLOW_MODULE_STYLES,
  GradientGlowModuleIllustration
} from '../glow/GradientGlowAssets';

const MODULE_TONE_CLASSES: Record<number, string> = {
  0: 'bg-sky-pastel border-sky-pastel-b',
  1: 'bg-mint border-mint-b',
  2: 'bg-yellow border-yellow-b',
  3: 'bg-lilac border-lilac-b',
  4: 'bg-amber border-amber-b',
  5: 'bg-pink border-pink-b',
  6: 'bg-sky-pastel border-sky-pastel-b'
};

function stripLeadingOrder(titulo: string): string {
  return titulo.replace(/^\d+\.\s*/, '');
}

function formatFasesLabel(active: number, total: number): string {
  if (total === 1) return '1 fase';
  return `${active} de ${total} fases ativas`;
}

function PaletteIcon({ className = 'w-4 h-4 shrink-0' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M12 3a9 9 0 0 0 0 18h1.5a2.5 2.5 0 0 0 0-5H12a2 2 0 0 1-2-2 2 2 0 0 1 2-2h4a5 5 0 0 0 5-5 4 4 0 0 0-9-4Z" />
      <circle cx="7.5" cy="10.5" r="1" fill="currentColor" stroke="none" />
      <circle cx="10.5" cy="7.5" r="1" fill="currentColor" stroke="none" />
      <circle cx="15" cy="7.5" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

function ChartIcon({ className = 'w-4 h-4 shrink-0' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M4 19h16" />
      <rect x="6" y="11" width="3" height="8" rx="1" />
      <rect x="11" y="7" width="3" height="12" rx="1" />
      <rect x="16" y="4" width="3" height="15" rx="1" />
    </svg>
  );
}

function AccountIcon({ className = 'w-4 h-4 shrink-0' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <circle cx="12" cy="8" r="4" />
      <path d="M5 20a7 7 0 0 1 14 0" />
    </svg>
  );
}

function TrophyBadgeIcon({ className = 'w-4 h-4 shrink-0' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <circle cx="12" cy="9" r="5.5" />
      <path d="M9.5 14 8 21l4-2 4 2-1.5-7" />
    </svg>
  );
}

interface HubTrilhasViewProps {
  aluno: PerfilAlunoDTO;
  isTutorMode: boolean;
  hasEducador?: boolean;
  planVersion?: number;
  onSelectModulo: (modulo: ModuloCatalogo) => void;
  onOpenProfileSwitcher: () => void;
  onOpenSettings: () => void;
  onOpenThemeModal: () => void;
  onOpenPerformance: () => void;
  onOpenAchievements: () => void;
  onOpenAccountSettings: () => void;
  onLogoutTutor: () => void;
  onOpenAuth: () => void;
  onToggleTutorMode: () => void;
}

export function HubTrilhasView({
  aluno,
  isTutorMode,
  hasEducador = false,
  planVersion = 0,
  onSelectModulo,
  onOpenProfileSwitcher,
  onOpenSettings,
  onOpenThemeModal,
  onOpenPerformance,
  onOpenAchievements,
  onOpenAccountSettings,
  onLogoutTutor,
  onOpenAuth,
  onToggleTutorMode
}: HubTrilhasViewProps) {
  const { prefs } = useSensory();
  const [holdProgress, setHoldProgress] = useState(0);
  const [progressMap, setProgressMap] = useState<Record<string, CachedFaseProgress>>(() =>
    readLocalProgressCache(aluno.id)
  );
  const [isOffline, setIsOffline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? !navigator.onLine : false
  );
  const [hasPendingSync, setHasPendingSync] = useState<boolean>(() => hasPendingProgressSync());
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    setProgressMap(readLocalProgressCache(aluno.id));
    let cancelled = false;
    void loadRemoteProgressCache(aluno.id).then((merged) => {
      if (!cancelled) {
        setProgressMap(merged);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [aluno.id, planVersion]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handleOnline = () => {
      setIsOffline(false);
      setHasPendingSync(hasPendingProgressSync());
    };
    const handleOffline = () => {
      setIsOffline(true);
    };
    const handleSyncStatus = () => {
      setHasPendingSync(hasPendingProgressSync());
    };
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    window.addEventListener('inclusivamente:sync-status', handleSyncStatus);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('inclusivamente:sync-status', handleSyncStatus);
    };
  }, []);

  const faseCountsByModulo = useMemo(() => {
    const counts = new Map<
      string,
      { active: number; total: number; completed: number; pct: number; isComplete: boolean }
    >();
    for (const modulo of MODULOS_CATALOGO) {
      const plan = loadModuloPlan(aluno.id, modulo);
      const activeFases = getActiveFasesSequence(plan);
      const active = activeFases.length;
      const completed = activeFases.filter(
        (fase) => progressMap[`${modulo.id}:${fase.faseId}`]?.concluido
      ).length;
      const pct = active > 0 ? Math.round((completed / active) * 100) : 0;
      counts.set(modulo.id, {
        active,
        total: modulo.fases.length,
        completed,
        pct,
        isComplete: active > 0 && completed >= active
      });
    }
    return counts;
  }, [aluno.id, planVersion, progressMap]);

  function renderOfflineBanner(_tone: 'dark' | 'light') {
    void isOffline;
    void hasPendingSync;
    return null;
  }

  function renderProgressBadge(
    completed: number,
    active: number,
    isComplete: boolean,
    pct: number,
    trackColor: string,
    fillColor: string,
    textColor: string,
    badgeBg: string
  ) {
    if (completed === 0) return null;
    return (
      <div className="space-y-2 w-full">
        <div className="flex items-center justify-between gap-2">
          <span
            className="inline-flex items-center px-3.5 py-1 rounded-full text-[0.85rem] leading-tight font-extrabold whitespace-nowrap"
            style={{ backgroundColor: badgeBg, color: textColor }}
          >
            {isComplete ? 'Concluído' : `${completed}/${active} fases`}
          </span>
        </div>
        <div
          className="h-1.5 w-full max-w-[7rem] rounded-full overflow-hidden"
          style={{ backgroundColor: trackColor }}
          aria-hidden="true"
        >
          <div
            className="h-full rounded-full transition-all duration-300"
            style={{ width: `${pct}%`, backgroundColor: fillColor }}
          />
        </div>
      </div>
    );
  }

  const touchActiveRef = useRef(false);
  const touchStartPosRef = useRef<{ x: number; y: number } | null>(null);
  const cleanupWindowHoldRef = useRef<(() => void) | null>(null);

  function stopHold() {
    if (cleanupWindowHoldRef.current) {
      cleanupWindowHoldRef.current();
      cleanupWindowHoldRef.current = null;
    }
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    touchActiveRef.current = false;
    touchStartPosRef.current = null;
    setHoldProgress(0);
  }

  function startHold() {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    const start = Date.now();
    timerRef.current = window.setInterval(() => {
      const elapsed = Date.now() - start;
      const pct = Math.min(100, Math.round((elapsed / 3000) * 100));
      setHoldProgress(pct);
      if (pct >= 100) {
        stopHold();
        onToggleTutorMode();
      }
    }, 50);
  }

  const holdButtonStyle: React.CSSProperties = {
    WebkitTouchCallout: 'none',
    WebkitUserSelect: 'none',
    userSelect: 'none',
    touchAction: 'none'
  };

  const holdButtonProps = {
    style: holdButtonStyle,
    onContextMenu: (e: React.MouseEvent<HTMLButtonElement>) => {
      e.preventDefault();
    },
    onTouchStart: (e: React.TouchEvent<HTMLButtonElement>) => {
      const touch = e.touches[0];
      stopHold();
      touchActiveRef.current = true;
      touchStartPosRef.current = touch ? { x: touch.clientX, y: touch.clientY } : null;

      const handleWindowTouchMove = (ev: TouchEvent) => {
        const currentTouch = ev.touches[0];
        const origin = touchStartPosRef.current;
        if (!currentTouch || !origin) return;
        const dist = Math.hypot(currentTouch.clientX - origin.x, currentTouch.clientY - origin.y);
        if (dist > 44) {
          stopHold();
        }
      };
      const handleWindowTouchEnd = () => {
        stopHold();
      };

      window.addEventListener('touchmove', handleWindowTouchMove, { passive: true });
      window.addEventListener('touchend', handleWindowTouchEnd);
      window.addEventListener('touchcancel', handleWindowTouchEnd);
      cleanupWindowHoldRef.current = () => {
        window.removeEventListener('touchmove', handleWindowTouchMove);
        window.removeEventListener('touchend', handleWindowTouchEnd);
        window.removeEventListener('touchcancel', handleWindowTouchEnd);
      };

      startHold();
    },
    onTouchEnd: () => {
      stopHold();
    },
    onTouchCancel: () => {
      stopHold();
    },
    onPointerDown: (e: React.PointerEvent<HTMLButtonElement>) => {
      if (e.pointerType === 'touch' || touchActiveRef.current) return;
      if (e.button !== 0) return;
      stopHold();
      const handleWindowPointerUp = () => {
        stopHold();
      };
      window.addEventListener('pointerup', handleWindowPointerUp);
      cleanupWindowHoldRef.current = () => {
        window.removeEventListener('pointerup', handleWindowPointerUp);
      };
      startHold();
    },
    onPointerUp: (e: React.PointerEvent<HTMLButtonElement>) => {
      if (e.pointerType === 'touch') return;
      stopHold();
    },
    onPointerLeave: (e: React.PointerEvent<HTMLButtonElement>) => {
      if (e.pointerType !== 'mouse') return;
      stopHold();
    },
    onPointerCancel: (e: React.PointerEvent<HTMLButtonElement>) => {
      if (e.pointerType === 'touch') return;
      stopHold();
    },
    onKeyDown: (e: React.KeyboardEvent<HTMLButtonElement>) => {
      if (e.key === ' ') {
        e.preventDefault();
      }
      if ((e.key === 'Enter' || e.key === ' ') && timerRef.current === null) {
        startHold();
      }
    },
    onKeyUp: stopHold,
    onBlur: () => {
      if (!touchActiveRef.current) {
        stopHold();
      }
    }
  };

  useEffect(() => () => stopHold(), []);

  const subtitle = isTutorMode
    ? 'Modo Tutor ativo — clique em um módulo para configurar fases e ordem'
    : 'Escolha uma trilha para brincar';

  const holdLabel =
    holdProgress > 0
      ? `Segurando... ${holdProgress}%`
      : 'Sair do Modo Tutor (Segure 3s)';

  const cardCta = isTutorMode ? 'Configurar fases' : 'Começar atividade';

  const renderDiscreetTutorTrigger = (tone: 'dark' | 'light') => {
    const radius = 15;
    const circumference = 2 * Math.PI * radius;
    const dashOffset = circumference * (1 - holdProgress / 100);
    const strokeColor = tone === 'dark' ? '#CFC2E8' : '#7A7267';
    const progressColor = tone === 'dark' ? '#F7B928' : '#39A96B';
    const bgColor =
      tone === 'dark' ? 'rgba(255, 255, 255, 0.06)' : 'rgba(61, 43, 31, 0.05)';

    return (
      <button
        type="button"
        {...holdButtonProps}
        aria-label="Acesso restrito"
        className={`relative w-9 h-9 rounded-full flex items-center justify-center shrink-0 cursor-pointer select-none touch-none transition-opacity duration-200 ${
          holdProgress > 0
            ? 'opacity-95'
            : 'opacity-25 hover:opacity-55 focus-visible:opacity-100'
        }`}
        style={{ ...holdButtonStyle, backgroundColor: bgColor }}
      >
        <svg
          viewBox="0 0 36 36"
          className="absolute inset-0 w-9 h-9 -rotate-90 pointer-events-none"
          aria-hidden="true"
        >
          <circle
            cx="18"
            cy="18"
            r={radius}
            fill="none"
            stroke={strokeColor}
            strokeOpacity="0.22"
            strokeWidth="2"
          />
          {holdProgress > 0 && (
            <circle
              cx="18"
              cy="18"
              r={radius}
              fill="none"
              stroke={progressColor}
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
            />
          )}
        </svg>
        <svg
          viewBox="0 0 20 20"
          className="w-4 h-4 relative z-10 pointer-events-none"
          fill="none"
          stroke={holdProgress > 0 ? progressColor : strokeColor}
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <rect x="4.5" y="9" width="11" height="8" rx="2" />
          <path d="M7 9V6.8a3 3 0 0 1 6 0V9" />
        </svg>
      </button>
    );
  };

  if (prefs.temaVisual === 'gradient-glow' && !prefs.highContrast) {
    return (
      <main className="relative z-10 min-h-screen max-w-6xl mx-auto px-4 sm:px-7 pt-5 sm:pt-6 pb-8 space-y-5 text-white">
        <header className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="flex items-center gap-4">
            <div className="rounded-full p-1 bg-white/15 border border-white/25 shrink-0">
              <AvatarBadge avatarId={aluno.avatarId} size={62} />
            </div>
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="font-display font-bold text-[32px] sm:text-[2.1rem] leading-tight text-white m-0">
                  Oláaa, <span className="text-[#FFE838]">{aluno.nomeApelido}</span>!
                </h1>
                {isTutorMode && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold bg-[#F7B928] text-[#230A47]">
                    Modo Tutor ativo
                  </span>
                )}
              </div>
              <p className="text-[0.94rem] sm:text-[1rem] text-[#CFC2E8] font-medium m-0">
                {subtitle}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 self-end lg:self-auto">
            {isTutorMode ? (
              <>
                <button type="button" onClick={onOpenProfileSwitcher} className="glow-top-btn">
                  <UserSwitchIcon className="w-5 h-5 text-[#CFC2E8] shrink-0" />
                  <span>Trocar perfil</span>
                </button>

                <button type="button" onClick={onOpenSettings} className="glow-top-btn">
                  <SettingsIcon className="w-5 h-5 text-[#F7B928] shrink-0" />
                  <span>Configurações</span>
                </button>

                <button type="button" onClick={onOpenThemeModal} className="glow-top-btn-amber">
                  <PaletteIcon className="w-5 h-5 shrink-0" />
                  <span>Tema</span>
                </button>

                <button type="button" onClick={onOpenPerformance} className="glow-top-btn">
                  <ChartIcon className="w-5 h-5 text-[#47C978] shrink-0" />
                  <span>Desempenho</span>
                </button>

                {hasEducador ? (
                  <>
                    <button type="button" onClick={onOpenAccountSettings} className="glow-top-btn">
                      <AccountIcon className="w-5 h-5 text-[#CFC2E8] shrink-0" />
                      <span>Minha Conta</span>
                    </button>
                    <button type="button" onClick={onLogoutTutor} className="glow-top-btn">
                      <span>Sair da conta</span>
                    </button>
                  </>
                ) : (
                  <button type="button" onClick={onOpenAuth} className="glow-top-btn">
                    <AccountIcon className="w-5 h-5 text-[#CFC2E8] shrink-0" />
                    <span>Entrar / Criar conta</span>
                  </button>
                )}

                <button
                  type="button"
                  {...holdButtonProps}
                  className="glow-top-btn"
                  style={{
                    borderColor: '#F7B928',
                    backgroundColor: 'rgba(247, 185, 40, 0.22)',
                    color: '#FFE89E'
                  }}
                >
                  {holdProgress > 0 && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-y-0 left-0 pointer-events-none"
                      style={{
                        width: `${holdProgress}%`,
                        backgroundColor: 'rgba(247, 185, 40, 0.55)'
                      }}
                    />
                  )}
                  <ShieldIcon className="w-5 h-5 relative z-10 shrink-0" />
                  <span className="relative z-10">{holdLabel}</span>
                </button>
              </>
            ) : (
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={onOpenAchievements}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-extrabold cursor-pointer transition-opacity opacity-90 hover:opacity-100"
                  style={{
                    backgroundColor: 'rgba(247, 185, 40, 0.18)',
                    border: '1.5px solid rgba(247, 185, 40, 0.5)',
                    color: '#FFE89E'
                  }}
                >
                  <TrophyBadgeIcon className="w-4 h-4 shrink-0" />
                  <span>Conquistas</span>
                </button>
                {renderDiscreetTutorTrigger('dark')}
              </div>
            )}
          </div>
        </header>

        {renderOfflineBanner('dark')}

        <section className="space-y-4" aria-label="Módulos da Trilha">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-bold text-[1.2rem] text-[#CFC2E8] m-0">
              Módulos da Trilha
            </h2>
            <span className="text-[0.82rem] font-bold text-[#CFC2E8]/80">
              {MODULOS_CATALOGO.length} módulos disponíveis
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {MODULOS_CATALOGO.map((modulo) => {
              const glowStyle = GLOW_MODULE_STYLES[modulo.ordem] ?? GLOW_MODULE_STYLES[0];
              const counts = faseCountsByModulo.get(modulo.id) ?? {
                active: modulo.fases.length,
                total: modulo.fases.length,
                completed: 0,
                pct: 0,
                isComplete: false
              };
              const titleColor = glowStyle.darkText ? '#230A47' : '#FFFFFF';
              const descColor = glowStyle.darkText ? '#3D1A6B' : '#F3ECFF';
              const badgeBg = glowStyle.darkText
                ? 'rgba(35, 10, 71, 0.14)'
                : 'rgba(255, 255, 255, 0.22)';

              return (
                <button
                  key={modulo.id}
                  type="button"
                  onClick={() => onSelectModulo(modulo)}
                  className="glow-module-card"
                  style={{ backgroundColor: glowStyle.bg, color: titleColor }}
                >
                  <div className="relative z-10 flex items-start justify-between gap-2 w-full">
                    <span
                      className="font-display font-bold text-[2.45rem] leading-none select-none"
                      style={{ color: titleColor }}
                    >
                      {modulo.ordem + 1}
                    </span>
                    {isTutorMode && (
                      <span
                        className="inline-flex items-center px-3 py-1 rounded-full text-xs font-extrabold shrink-0"
                        style={{ backgroundColor: badgeBg, color: titleColor }}
                      >
                        {formatFasesLabel(counts.active, counts.total)}
                      </span>
                    )}
                  </div>

                  <div className="relative z-10 my-3 pr-24 space-y-1">
                    <h3
                      className="font-display font-bold text-[1.35rem] leading-tight m-0"
                      style={{ color: titleColor }}
                    >
                      {stripLeadingOrder(modulo.titulo)}
                    </h3>
                    <p
                      className="text-[0.9rem] font-semibold leading-snug m-0"
                      style={{ color: descColor }}
                    >
                      {modulo.subtitulo}
                    </p>
                  </div>

                  <div className="relative z-10 pt-1 space-y-2">
                    {renderProgressBadge(
                      counts.completed,
                      counts.active,
                      counts.isComplete,
                      counts.pct,
                      badgeBg,
                      titleColor,
                      titleColor,
                      badgeBg
                    )}
                    <span
                      className="inline-flex items-center gap-1.5 font-extrabold text-[0.92rem]"
                      style={{ color: titleColor }}
                    >
                      <span>{cardCta}</span>
                      <span aria-hidden="true">→</span>
                    </span>
                  </div>

                  <div className="absolute bottom-2 right-2 z-0 pointer-events-none">
                    <GradientGlowModuleIllustration ordem={modulo.ordem} />
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      </main>
    );
  }

  if (prefs.temaVisual === 'cartoon' && !prefs.highContrast) {
    return (
      <main className="relative z-10 min-h-screen max-w-6xl mx-auto px-5 sm:px-8 pt-5 sm:pt-6 pb-8 space-y-6">
        <CartoonScribbleModalBox seed={777} className="p-5 sm:p-7 text-[#2D2A26] rounded-none">
          <div className="relative flex flex-col gap-5">
            {!isTutorMode && (
              <div className="absolute top-0 right-0 z-20 flex items-center gap-2">
                <button
                  type="button"
                  onClick={onOpenAchievements}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-extrabold cursor-pointer"
                  style={{
                    backgroundColor: '#FBF3DF',
                    border: '1.5px solid #D9BC73',
                    color: '#3D2B1F'
                  }}
                >
                  <TrophyBadgeIcon className="w-4 h-4 shrink-0" />
                  <span>Conquistas</span>
                </button>
                {renderDiscreetTutorTrigger('light')}
              </div>
            )}
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 pr-11">
              <div className="w-20 h-20 shrink-0 flex items-center justify-center">
                <AvatarBadge avatarId={aluno.avatarId} size={74} />
              </div>

              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h1 className="font-crayon crayon-title text-[32px] sm:text-[2.55rem] leading-none text-[#2B2723] m-0">
                    <span className="text-[#E03E36]">O</span>
                    <span className="text-[#45A847]">l</span>
                    <span className="text-[#7E43A8]">á</span>
                    <span className="text-[#F07A28]">a</span>
                    <span className="text-[#2E6F9E]">a</span>,{' '}
                    <span className="text-[#2E6F9E]">{aluno.nomeApelido}</span>!
                  </h1>
                  {isTutorMode && (
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-extrabold bg-[#7AD46B] text-[#1F3B1B] border-2 border-[#2E7A26]">
                      Modo Tutor ativo
                    </span>
                  )}
                </div>
                <CartoonSquiggleUnderline />
                <p className="text-[1.12rem] sm:text-[1.22rem] leading-snug text-[#464039] m-0">
                  {subtitle}
                </p>
              </div>
            </div>

            {isTutorMode && (
              <div className="flex flex-wrap items-center gap-4 pt-1">
                <CartoonCrayonButton seed={101} variant="cream" onClick={onOpenSettings}>
                  <CartoonGearIcon />
                  <span>Configurações</span>
                </CartoonCrayonButton>

                <CartoonCrayonButton seed={202} variant="cream" onClick={onOpenProfileSwitcher}>
                  <CartoonProfilesIcon />
                  <span>Trocar perfil</span>
                </CartoonCrayonButton>

                <CartoonCrayonButton seed={252} variant="green" onClick={onOpenThemeModal}>
                  <PaletteIcon />
                  <span>Tema</span>
                </CartoonCrayonButton>

                <CartoonCrayonButton seed={275} variant="cream" onClick={onOpenPerformance}>
                  <ChartIcon />
                  <span>Desempenho</span>
                </CartoonCrayonButton>

                {hasEducador ? (
                  <>
                    <CartoonCrayonButton seed={289} variant="cream" onClick={onOpenAccountSettings}>
                      <AccountIcon />
                      <span>Minha Conta</span>
                    </CartoonCrayonButton>
                    <CartoonCrayonButton seed={295} variant="cream" onClick={onLogoutTutor}>
                      <span>Sair da conta</span>
                    </CartoonCrayonButton>
                  </>
                ) : (
                  <CartoonCrayonButton seed={289} variant="cream" onClick={onOpenAuth}>
                    <AccountIcon />
                    <span>Entrar / Criar conta</span>
                  </CartoonCrayonButton>
                )}

                <CartoonCrayonButton
                  seed={303}
                  variant="blue"
                  progress={holdProgress / 100}
                  {...holdButtonProps}
                >
                  <CartoonShieldIcon />
                  <span>{holdLabel}</span>
                </CartoonCrayonButton>
              </div>
            )}
          </div>
        </CartoonScribbleModalBox>

        {renderOfflineBanner('light')}

        <section
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-7 gap-y-8"
          aria-label="Módulos de Matemática"
        >
          {MODULOS_CATALOGO.map((modulo) => {
            const style = CARTOON_MODULE_STYLES[modulo.ordem] ?? CARTOON_MODULE_STYLES[0];
            const counts = faseCountsByModulo.get(modulo.id) ?? {
              active: modulo.fases.length,
              total: modulo.fases.length,
              completed: 0,
              pct: 0,
              isComplete: false
            };
            return (
              <CartoonPaperCard
                key={modulo.id}
                seed={style.seed}
                tintRgba={style.tintRgba}
                scribbleColor={style.scribbleColor}
                tilt={style.tilt}
                onClick={() => onSelectModulo(modulo)}
              >
                <div className="relative z-20 flex items-start justify-between gap-2">
                  <CartoonBadgeCircle
                    seed={style.seed + 50}
                    color={style.badgeColor}
                    className="w-[4.6rem] h-[4.6rem] -mt-7 -ml-5"
                    textClassName="text-[2.55rem]"
                  >
                    {modulo.ordem + 1}
                  </CartoonBadgeCircle>
                  {isTutorMode && (
                    <span className="font-hand font-bold text-[1.02rem] text-[#5B534A] pt-0.5">
                      {formatFasesLabel(counts.active, counts.total)}
                    </span>
                  )}
                </div>

                <div className="relative z-10 mt-1 mb-3 pr-24 space-y-1">
                  <h2 className="font-crayon text-[1.55rem] leading-tight text-[#2B2723] m-0">
                    {stripLeadingOrder(modulo.titulo)}
                  </h2>
                  <p className="text-[1.02rem] leading-snug text-[#4E473F] m-0">
                    {modulo.subtitulo}
                  </p>
                </div>

                <div className="relative z-10 pt-1 space-y-2">
                  {renderProgressBadge(
                    counts.completed,
                    counts.active,
                    counts.isComplete,
                    counts.pct,
                    'rgba(43, 39, 35, 0.14)',
                    '#39A96B',
                    '#2B2723',
                    'rgba(250, 244, 230, 0.85)'
                  )}
                  <span className="font-hand font-bold text-[1.1rem] text-[#2E6F9E] inline-flex items-center gap-1.5">
                    <span>{cardCta}</span>
                    <CartoonArrowIcon />
                  </span>
                </div>

                <div className="absolute bottom-2 right-2 z-10 pointer-events-none">
                  <CartoonModuleDoodle ordem={modulo.ordem} />
                </div>
              </CartoonPaperCard>
            );
          })}
        </section>
      </main>
    );
  }

  if (prefs.temaVisual === 'flat' && !prefs.highContrast) {
    return (
      <main className="relative z-10 min-h-screen max-w-6xl mx-auto px-4 sm:px-7 pt-5 sm:pt-6 pb-8 space-y-5 text-[#3D2B1F]">
        <header className="club-header">
          <div className="scout-ribbon" />

          <div className="hidden sm:flex items-center gap-2.5 absolute top-5 right-6" aria-hidden="true">
            <svg viewBox="0 0 24 24" className="w-6 h-6"><polygon points="12,2 22,20 2,20" fill="#FFD633" /></svg>
            <svg viewBox="0 0 24 24" className="w-6 h-6"><polygon points="12,2 22,12 12,22 2,12" fill="#F47C20" /></svg>
            <svg viewBox="0 0 24 24" className="w-6 h-6"><circle cx="12" cy="12" r="9.5" fill="#1E78D8" /><circle cx="12" cy="12" r="4" fill="#FFFDF5" /></svg>
            <svg viewBox="0 0 24 24" className="w-6 h-6"><path d="M12,2 C18,6 20,13 12,22 C4,13 6,6 12,2 Z" fill="#39A96B" /></svg>
          </div>

          <div className="p-6 sm:p-7 flex flex-col gap-5">
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-5 sm:pr-32">
              <div className="w-20 h-20 rounded-full bg-[#D9F3FF] flex items-center justify-center shrink-0">
                <AvatarBadge avatarId={aluno.avatarId} size={72} />
              </div>
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h1 className="font-bold text-[32px] sm:text-[2.05rem] leading-tight m-0 text-[#3D2B1F]">
                    Oláaa, <span className="text-[#1E78D8]">{aluno.nomeApelido}</span>!
                  </h1>
                  {isTutorMode && (
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-extrabold bg-[#39A96B] text-[#FFFDF5]">
                      Modo Tutor ativo
                    </span>
                  )}
                </div>
                <p className="text-[0.98rem] sm:text-[1.04rem] font-bold text-[#6B5647] m-0">
                  {subtitle}
                </p>
              </div>
            </div>

            {isTutorMode ? (
              <div className="flex flex-wrap items-center gap-3.5">
                <button type="button" onClick={onOpenSettings} className="btn-toy btn-sand">
                  <FlatGearIcon />
                  <span>Configurações</span>
                </button>

                <button type="button" onClick={onOpenProfileSwitcher} className="btn-toy btn-mint">
                  <FlatProfilesIcon />
                  <span>Trocar perfil</span>
                </button>

                <button type="button" onClick={onOpenThemeModal} className="btn-toy btn-sand">
                  <PaletteIcon />
                  <span>Tema</span>
                </button>

                <button type="button" onClick={onOpenPerformance} className="btn-toy btn-mint">
                  <ChartIcon />
                  <span>Desempenho</span>
                </button>

                {hasEducador ? (
                  <>
                    <button type="button" onClick={onOpenAccountSettings} className="btn-toy btn-sand">
                      <AccountIcon />
                      <span>Minha Conta</span>
                    </button>
                    <button type="button" onClick={onLogoutTutor} className="btn-toy btn-sand">
                      <span>Sair da conta</span>
                    </button>
                  </>
                ) : (
                  <button type="button" onClick={onOpenAuth} className="btn-toy btn-sand">
                    <AccountIcon />
                    <span>Entrar / Criar conta</span>
                  </button>
                )}

                <button
                  type="button"
                  {...holdButtonProps}
                  className="btn-toy btn-tutor"
                >
                  {holdProgress > 0 && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-y-0 left-0 bg-[#FFD633]/45 pointer-events-none"
                      style={{ width: `${holdProgress}%` }}
                    />
                  )}
                  <span className="relative z-10 inline-flex items-center gap-2">
                    <FlatShieldIcon />
                    <span>{holdLabel}</span>
                  </span>
                </button>
              </div>
            ) : (
              <div className="flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={onOpenAchievements}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-extrabold cursor-pointer"
                  style={{
                    backgroundColor: '#FBF3DF',
                    border: '1.5px solid #D9BC73',
                    color: '#3D2B1F'
                  }}
                >
                  <TrophyBadgeIcon className="w-4 h-4 shrink-0" />
                  <span>Conquistas</span>
                </button>
                {renderDiscreetTutorTrigger('light')}
              </div>
            )}
          </div>
        </header>

        {renderOfflineBanner('light')}

        <section
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          aria-label="Módulos de Matemática"
        >
          {MODULOS_CATALOGO.map((modulo) => {
            const style = FLAT_MODULE_STYLES[modulo.ordem] ?? FLAT_MODULE_STYLES[0];
            const counts = faseCountsByModulo.get(modulo.id) ?? {
              active: modulo.fases.length,
              total: modulo.fases.length,
              completed: 0,
              pct: 0,
              isComplete: false
            };
            return (
              <button
                key={modulo.id}
                type="button"
                onClick={() => onSelectModulo(modulo)}
                style={{ '--mod-shadow': style.shadow } as React.CSSProperties}
                className="flat-module-card"
              >
                <div
                  className="w-[4.5rem] sm:w-[4.85rem] shrink-0 flex items-center justify-center self-stretch"
                  style={{ backgroundColor: style.accent, color: style.badgeText }}
                >
                  <span className="text-[3.4rem] font-extrabold leading-none select-none">
                    {modulo.ordem + 1}
                  </span>
                </div>

                <div className="relative flex-1 p-5 flex flex-col justify-between gap-2 min-w-0">
                  {isTutorMode && (
                    <div className="flex justify-end">
                      <span className="pill-phase">
                        {formatFasesLabel(counts.active, counts.total)}
                      </span>
                    </div>
                  )}

                  <div className="space-y-1 pr-20">
                    <h2 className="font-bold text-[1.25rem] leading-tight text-[#3D2B1F] m-0">
                      {stripLeadingOrder(modulo.titulo)}
                    </h2>
                    <p className="text-[0.9rem] font-bold leading-snug text-[#6B5647] m-0">
                      {modulo.subtitulo}
                    </p>
                  </div>

                  <div className="pt-2 space-y-2">
                    {renderProgressBadge(
                      counts.completed,
                      counts.active,
                      counts.isComplete,
                      counts.pct,
                      'rgba(61, 43, 31, 0.12)',
                      '#39A96B',
                      '#3D2B1F',
                      '#EFE7D6'
                    )}
                    <span className="inline-flex items-center gap-1.5 font-bold text-[0.92rem] text-[#1E78D8]">
                      <span>{cardCta}</span>
                      <ForwardIcon />
                    </span>
                  </div>

                  <div className="absolute bottom-1.5 right-1.5 pointer-events-none scale-90 origin-bottom-right">
                    <FlatModuleIllustration ordem={modulo.ordem} />
                  </div>
                </div>
              </button>
            );
          })}
        </section>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-studio text-ink px-5 py-5 flex flex-col items-center">
      <div className="w-full max-w-5xl space-y-6">
        <header className="card-tactile p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <AvatarBadge avatarId={aluno.avatarId} size={46} />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-[32px] sm:text-3xl font-extrabold leading-tight m-0">
                  Oláaa, {aluno.nomeApelido}!
                </h1>
                {isTutorMode && (
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-mint-active text-ink">
                    Modo Tutor ativo
                  </span>
                )}
              </div>
              <p className="text-ink-muted m-0 mt-1 text-sm font-semibold max-w-[54ch]">
                {subtitle}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {isTutorMode ? (
              <>
                <button
                  type="button"
                  onClick={onOpenSettings}
                  className="btn-pill bg-card text-ink border-soft-border"
                >
                  <SettingsIcon />
                  <span>Configurações</span>
                </button>
                <button
                  type="button"
                  onClick={onOpenProfileSwitcher}
                  className="btn-pill bg-card text-ink border-soft-border"
                >
                  <UserSwitchIcon />
                  <span>Trocar perfil</span>
                </button>
                <button
                  type="button"
                  onClick={onOpenThemeModal}
                  className="btn-pill bg-amber text-ink border-amber-b"
                >
                  <PaletteIcon />
                  <span>Tema</span>
                </button>
                <button
                  type="button"
                  onClick={onOpenPerformance}
                  className="btn-pill bg-mint text-ink border-mint-b"
                >
                  <ChartIcon />
                  <span>Desempenho</span>
                </button>
                {hasEducador ? (
                  <>
                    <button
                      type="button"
                      onClick={onOpenAccountSettings}
                      className="btn-pill bg-card text-ink border-soft-border"
                    >
                      <AccountIcon />
                      <span>Minha Conta</span>
                    </button>
                    <button
                      type="button"
                      onClick={onLogoutTutor}
                      className="btn-pill bg-card text-ink border-soft-border"
                    >
                      <span>Sair da conta</span>
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={onOpenAuth}
                    className="btn-pill bg-card text-ink border-soft-border"
                  >
                    <AccountIcon />
                    <span>Entrar / Criar conta</span>
                  </button>
                )}
                <button
                  type="button"
                  {...holdButtonProps}
                  className="btn-pill relative overflow-hidden bg-deep-blue text-[#FAF7F2] border-[#254961]"
                >
                  {holdProgress > 0 && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-y-0 left-0 bg-mint-active/45"
                      style={{ width: `${holdProgress}%` }}
                    />
                  )}
                  <span className="relative inline-flex items-center gap-2">
                    <ShieldIcon />
                    <span>{holdLabel}</span>
                  </span>
                </button>
              </>
            ) : (
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={onOpenAchievements}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-extrabold cursor-pointer"
                  style={
                    prefs.highContrast
                      ? {
                          backgroundColor: '#242A33',
                          border: '2px solid #FFE838',
                          color: '#FFE838'
                        }
                      : {
                          backgroundColor: '#FBF3DF',
                          border: '1.5px solid #D9BC73',
                          color: '#2D3138'
                        }
                  }
                >
                  <TrophyBadgeIcon className="w-4 h-4 shrink-0" />
                  <span>Conquistas</span>
                </button>
                {renderDiscreetTutorTrigger(prefs.highContrast ? 'dark' : 'light')}
              </div>
            )}
          </div>
        </header>

        {renderOfflineBanner(prefs.highContrast ? 'dark' : 'light')}

        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {MODULOS_CATALOGO.map((modulo) => {
            const toneClass = MODULE_TONE_CLASSES[modulo.ordem] ?? 'bg-card border-soft-border';
            const counts = faseCountsByModulo.get(modulo.id) ?? {
              active: modulo.fases.length,
              total: modulo.fases.length,
              completed: 0,
              pct: 0,
              isComplete: false
            };
            return (
              <button
                key={modulo.id}
                type="button"
                onClick={() => onSelectModulo(modulo)}
                className={`card-tactile p-5 text-left flex flex-col justify-between gap-4 min-h-[10.5rem] cursor-pointer hover:-translate-y-0.5 transition-transform ${toneClass}`}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center justify-center w-11 h-11 rounded-2xl bg-cream text-ink text-2xl font-extrabold border-2 border-soft-border">
                      {modulo.ordem + 1}
                    </span>
                    {isTutorMode && (
                      <span className="inline-block px-2.5 py-0.5 rounded-full bg-cream text-ink text-xs font-extrabold">
                        {formatFasesLabel(counts.active, counts.total)}
                      </span>
                    )}
                  </div>
                  <h2 className="text-lg font-extrabold m-0 text-ink">
                    {stripLeadingOrder(modulo.titulo)}
                  </h2>
                  <p className="text-sm font-semibold text-ink/85 m-0">{modulo.subtitulo}</p>
                </div>
                <div className="space-y-2 w-full">
                  {renderProgressBadge(
                    counts.completed,
                    counts.active,
                    counts.isComplete,
                    counts.pct,
                    prefs.highContrast ? 'rgba(250, 247, 242, 0.2)' : 'rgba(30, 41, 59, 0.14)',
                    prefs.highContrast ? '#FFE838' : '#39A96B',
                    prefs.highContrast ? '#FAF7F2' : '#242A33',
                    prefs.highContrast ? '#242A33' : '#FAF7F2'
                  )}
                  <span className="inline-flex items-center gap-1.5 font-extrabold text-sm text-ink">
                    <span>{cardCta}</span>
                    <ForwardIcon />
                  </span>
                </div>
              </button>
            );
          })}
        </section>
      </div>
    </main>
  );
}
