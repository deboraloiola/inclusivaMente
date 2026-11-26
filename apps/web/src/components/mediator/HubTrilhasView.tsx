import React, { useEffect, useRef, useState } from 'react';
import { MODULOS_CATALOGO, type ModuloCatalogo, type PerfilAlunoDTO } from '@inclusivamente/shared';
import { AvatarBadge } from '../hud/AvatarBadge';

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

  return (
    <main className="min-h-screen bg-studio text-ink px-4 py-6 flex flex-col items-center">
      <div className="w-full max-w-5xl space-y-5">
        <header className="card-tactile p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <AvatarBadge avatarId={aluno.avatarId} size={46} />
            <div>
              <h1 className="text-2xl font-extrabold m-0">Trilhas de Matemática — {aluno.nomeApelido}</h1>
              <p className="text-ink-muted m-0 mt-0.5 text-sm font-semibold">
                Escolha um módulo abaixo para preparar a atividade da criança.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <a href="/configuracoes" className="btn-pill bg-card text-ink border-soft-border no-underline">
              Configurações
            </a>
            <button
              type="button"
              onClick={onChangePerfil}
              className="btn-pill bg-card text-ink border-soft-border"
            >
              Trocar perfil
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
              <span className="relative">
                {holdProgress > 0 ? `Segurando... ${holdProgress}%` : 'Painel do Tutor (Segure 3s)'}
              </span>
            </button>
          </div>
        </header>

        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {MODULOS_CATALOGO.map((modulo) => (
            <button
              key={modulo.id}
              type="button"
              onClick={() => onSelectModulo(modulo)}
              className="card-tactile p-4 text-left flex flex-col justify-between gap-3 min-h-[9.5rem] cursor-pointer hover:-translate-y-0.5 transition-transform"
              style={{
                backgroundColor: modulo.corFundo,
                borderColor: modulo.corBorda
              }}
            >
              <div className="space-y-1">
                <span className="inline-block px-2.5 py-0.5 rounded-full bg-cream text-ink text-xs font-extrabold">
                  {modulo.fases.length} {modulo.fases.length === 1 ? 'fase' : 'fases'}
                </span>
                <h2 className="text-lg font-extrabold m-0 text-ink">{modulo.titulo}</h2>
                <p className="text-sm font-semibold text-ink/85 m-0">{modulo.subtitulo}</p>
              </div>
              <span className="font-extrabold text-sm text-ink">Preparar atividade →</span>
            </button>
          ))}
        </section>
      </div>
    </main>
  );
}
