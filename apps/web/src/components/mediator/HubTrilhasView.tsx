import React, { useEffect, useRef, useState } from 'react';
import { MODULOS_CATALOGO, type ModuloCatalogo, type PerfilAlunoDTO } from '@inclusivamente/shared';
import { useSensory } from '../../context/SensoryContext';
import { AvatarBadge } from '../hud/AvatarBadge';
import { ForwardIcon, SettingsIcon, ShieldIcon, UserSwitchIcon } from '../hud/AppIcons';
import {
  CartoonBadgeCircle,
  CartoonCloudBox,
  CartoonCrayonButton,
  CartoonPaperCard
} from '../cartoon/CartoonCanvas';
import {
  CARTOON_MODULE_STYLES,
  CartoonArrowIcon,
  CartoonGearIcon,
  CartoonModuleDoodle,
  CartoonPandaAvatar,
  CartoonProfilesIcon,
  CartoonShieldIcon,
  CartoonSquiggleUnderline
} from '../cartoon/CartoonDoodles';
import {
  FLAT_MODULE_STYLES,
  FlatGearIcon,
  FlatModuleIllustration,
  FlatPandaAvatar,
  FlatProfilesIcon,
  FlatShieldIcon
} from '../flat/FlatThemeAssets';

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

interface HubTrilhasViewProps {
  aluno: PerfilAlunoDTO;
  onSelectModulo: (modulo: ModuloCatalogo) => void;
  onOpenTutor: () => void;
  onChangePerfil: () => void;
}

export function HubTrilhasView({
  aluno,
  onSelectModulo,
  onOpenTutor,
  onChangePerfil
}: HubTrilhasViewProps) {
  const { prefs } = useSensory();
  const [holdProgress, setHoldProgress] = useState(0);
  const timerRef = useRef<number | null>(null);

  function stopHold() {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setHoldProgress(0);
  }

  function startHold() {
    stopHold();
    const start = Date.now();
    timerRef.current = window.setInterval(() => {
      const elapsed = Date.now() - start;
      const pct = Math.min(100, Math.round((elapsed / 3000) * 100));
      setHoldProgress(pct);
      if (pct >= 100) {
        stopHold();
        onOpenTutor();
      }
    }, 50);
  }

  useEffect(() => () => stopHold(), []);

  if (prefs.temaVisual === 'cartoon' && !prefs.highContrast) {
    return (
      <main className="relative z-10 min-h-screen max-w-6xl mx-auto px-5 sm:px-8 pt-8 sm:pt-10 pb-32 space-y-10">
        <CartoonCloudBox seed={777} className="header-cloud-wrap">
          <div className="flex flex-col gap-5">
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
              <div className="w-20 h-20 shrink-0 flex items-center justify-center">
                <CartoonPandaAvatar />
              </div>

              <div className="space-y-1">
                <h1 className="font-crayon crayon-title text-[2rem] sm:text-[2.55rem] leading-none text-[#2B2723] m-0">
                  <span className="text-[#E03E36]">T</span>
                  <span className="text-[#45A847]">r</span>
                  <span className="text-[#7E43A8]">i</span>
                  <span className="text-[#F07A28]">l</span>
                  <span className="text-[#2E6F9E]">h</span>
                  as de Matemática — <span className="text-[#2E6F9E]">{aluno.nomeApelido}</span>
                </h1>
                <CartoonSquiggleUnderline />
                <p className="text-[1.12rem] sm:text-[1.22rem] leading-snug text-[#464039] m-0">
                  Escolha um módulo abaixo na sequência para preparar a atividade da criança.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-1">
              <CartoonCrayonButton seed={101} variant="cream" href="/configuracoes">
                <CartoonGearIcon />
                <span>Configurações</span>
              </CartoonCrayonButton>

              <CartoonCrayonButton seed={202} variant="cream" onClick={onChangePerfil}>
                <CartoonProfilesIcon />
                <span>Trocar perfil</span>
              </CartoonCrayonButton>

              <CartoonCrayonButton
                seed={303}
                variant="blue"
                progress={holdProgress / 100}
                onPointerDown={startHold}
                onPointerUp={stopHold}
                onPointerLeave={stopHold}
                onPointerCancel={stopHold}
                onKeyDown={(e) => {
                  if ((e.key === 'Enter' || e.key === ' ') && timerRef.current === null) {
                    startHold();
                  }
                }}
                onKeyUp={stopHold}
              >
                <CartoonShieldIcon />
                <span>{holdProgress > 0 ? `Segurando... ${holdProgress}%` : 'Painel do Tutor (Segure 3s)'}</span>
              </CartoonCrayonButton>
            </div>
          </div>
        </CartoonCloudBox>

        <section
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-7 gap-y-8"
          aria-label="Módulos de Matemática"
        >
          {MODULOS_CATALOGO.map((modulo) => {
            const style = CARTOON_MODULE_STYLES[modulo.ordem] ?? CARTOON_MODULE_STYLES[0];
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
                  <span className="font-hand font-bold text-[1.02rem] text-[#5B534A] pt-0.5">
                    {modulo.fases.length} {modulo.fases.length === 1 ? 'fase' : 'fases'}
                  </span>
                </div>

                <div className="relative z-10 mt-1 mb-3 pr-24 space-y-1">
                  <h2 className="font-crayon text-[1.55rem] leading-tight text-[#2B2723] m-0">
                    {stripLeadingOrder(modulo.titulo)}
                  </h2>
                  <p className="text-[1.02rem] leading-snug text-[#4E473F] m-0">
                    {modulo.subtitulo}
                  </p>
                </div>

                <div className="relative z-10 pt-1">
                  <span className="font-hand font-bold text-[1.1rem] text-[#2E6F9E] inline-flex items-center gap-1.5">
                    <span>Preparar atividade</span>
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
      <main className="relative z-10 min-h-screen max-w-6xl mx-auto px-4 sm:px-7 pt-6 sm:pt-8 pb-24 space-y-7 text-[#3D2B1F]">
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
                <FlatPandaAvatar />
              </div>
              <div className="space-y-1">
                <h1 className="font-bold text-[1.65rem] sm:text-[2.05rem] leading-tight m-0 text-[#3D2B1F]">
                  Trilhas de Matemática — <span className="text-[#1E78D8]">{aluno.nomeApelido}</span>
                </h1>
                <p className="text-[0.98rem] sm:text-[1.04rem] font-bold text-[#6B5647] m-0">
                  Escolha um módulo abaixo na sequência para preparar a atividade da criança.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3.5">
              <a href="/configuracoes" className="btn-toy btn-sand no-underline">
                <FlatGearIcon />
                <span>Configurações</span>
              </a>

              <button type="button" onClick={onChangePerfil} className="btn-toy btn-mint">
                <FlatProfilesIcon />
                <span>Trocar perfil</span>
              </button>

              <button
                type="button"
                onPointerDown={startHold}
                onPointerUp={stopHold}
                onPointerLeave={stopHold}
                onPointerCancel={stopHold}
                onKeyDown={(e) => {
                  if ((e.key === 'Enter' || e.key === ' ') && timerRef.current === null) {
                    startHold();
                  }
                }}
                onKeyUp={stopHold}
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
                  <span>{holdProgress > 0 ? `Segurando... ${holdProgress}%` : 'Painel do Tutor (Segure 3s)'}</span>
                </span>
              </button>
            </div>
          </div>
        </header>

        <section
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          aria-label="Módulos de Matemática"
        >
          {MODULOS_CATALOGO.map((modulo) => {
            const style = FLAT_MODULE_STYLES[modulo.ordem] ?? FLAT_MODULE_STYLES[0];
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
                  <div className="flex justify-end">
                    <span className="pill-phase">
                      {modulo.fases.length} {modulo.fases.length === 1 ? 'fase' : 'fases'}
                    </span>
                  </div>

                  <div className="space-y-1 pr-20">
                    <h2 className="font-bold text-[1.25rem] leading-tight text-[#3D2B1F] m-0">
                      {stripLeadingOrder(modulo.titulo)}
                    </h2>
                    <p className="text-[0.9rem] font-bold leading-snug text-[#6B5647] m-0">
                      {modulo.subtitulo}
                    </p>
                  </div>

                  <div className="pt-2">
                    <span className="inline-flex items-center gap-1.5 font-bold text-[0.92rem] text-[#1E78D8]">
                      <span>Preparar atividade</span>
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
    <main className="min-h-screen bg-studio text-ink px-5 py-8 flex flex-col items-center">
      <div className="w-full max-w-5xl space-y-6">
        <header className="card-tactile p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <AvatarBadge avatarId={aluno.avatarId} size={46} />
            <div>
              <h1 className="text-2xl font-extrabold m-0">Trilhas de Matemática — {aluno.nomeApelido}</h1>
              <p className="text-ink-muted m-0 mt-1 text-sm font-semibold max-w-[54ch]">
                Escolha um módulo abaixo na sequência para preparar a atividade da criança.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <a href="/configuracoes" className="btn-pill bg-card text-ink border-soft-border no-underline">
              <SettingsIcon />
              <span>Configurações</span>
            </a>
            <button
              type="button"
              onClick={onChangePerfil}
              className="btn-pill bg-card text-ink border-soft-border"
            >
              <UserSwitchIcon />
              <span>Trocar perfil</span>
            </button>
            <button
              type="button"
              onPointerDown={startHold}
              onPointerUp={stopHold}
              onPointerLeave={stopHold}
              onPointerCancel={stopHold}
              onKeyDown={(e) => {
                if ((e.key === 'Enter' || e.key === ' ') && timerRef.current === null) {
                  startHold();
                }
              }}
              onKeyUp={stopHold}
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
                <span>{holdProgress > 0 ? `Segurando... ${holdProgress}%` : 'Painel do Tutor (Segure 3s)'}</span>
              </span>
            </button>
          </div>
        </header>

        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {MODULOS_CATALOGO.map((modulo) => {
            const toneClass = MODULE_TONE_CLASSES[modulo.ordem] ?? 'bg-card border-soft-border';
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
                    <span className="inline-block px-2.5 py-0.5 rounded-full bg-cream text-ink text-xs font-extrabold">
                      {modulo.fases.length} {modulo.fases.length === 1 ? 'fase' : 'fases'}
                    </span>
                  </div>
                  <h2 className="text-lg font-extrabold m-0 text-ink">{stripLeadingOrder(modulo.titulo)}</h2>
                  <p className="text-sm font-semibold text-ink/85 m-0">{modulo.subtitulo}</p>
                </div>
                <span className="inline-flex items-center gap-1.5 font-extrabold text-sm text-ink">
                  <span>Preparar atividade</span>
                  <ForwardIcon />
                </span>
              </button>
            );
          })}
        </section>
      </div>
    </main>
  );
}
