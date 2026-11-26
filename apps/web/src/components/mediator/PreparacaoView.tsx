import React, { useState } from 'react';
import type { ModoSensorialVisual, ModuloCatalogo } from '@inclusivamente/shared';
import { BottomHud, getDecimalHudSlots } from '../hud/BottomHud';

interface PreparacaoViewProps {
  modulo: ModuloCatalogo;
  onBack: () => void;
  onStartActivity: (config: {
    faseId: string;
    subetapa: string;
    modoVisual: ModoSensorialVisual;
  }) => void;
}

export function PreparacaoView({ modulo, onBack, onStartActivity }: PreparacaoViewProps) {
  const [faseId, setFaseId] = useState(modulo.fases[0]?.id ?? '');
  const activeFase = modulo.fases.find((f) => f.id === faseId) ?? modulo.fases[0];
  const [subetapa, setSubetapa] = useState(activeFase?.subetapas?.[0] ?? '');
  const [modoVisual, setModoVisual] = useState<ModoSensorialVisual>('mesa-3d');
  const [vrAceito, setVrAceito] = useState(false);

  const [previewNumber, setPreviewNumber] = useState<number>(123);
  const [activeSlotId, setActiveSlotId] = useState<string | null>('centena');
  const [placedMessage, setPlacedMessage] = useState('Toque em uma peça no HUD abaixo e depois na área de destino.');

  const hudSlots = getDecimalHudSlots(previewNumber);

  return (
    <main className="min-h-screen bg-studio text-ink px-4 py-6 flex flex-col items-center">
      <div className="w-full max-w-5xl space-y-5">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-extrabold m-0">Preparar: {modulo.titulo}</h1>
            <p className="text-ink-muted m-0 mt-1 text-sm font-semibold">
              Configure a fase e o conforto visual antes de entregar para a criança.
            </p>
          </div>
          <div className="flex gap-2">
            <a href="/configuracoes" className="btn-pill bg-cream text-ink border-soft-border no-underline">
              Configurações
            </a>
            <button type="button" onClick={onBack} className="btn-pill bg-card text-ink border-soft-border">
              ← Voltar ao Hub
            </button>
          </div>
        </header>

        <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="card-tactile p-5 space-y-4">
            <h2 className="text-lg font-extrabold m-0">1. Fase e subetapa</h2>
            <div className="space-y-2">
              {modulo.fases.map((fase) => (
                <button
                  key={fase.id}
                  type="button"
                  aria-pressed={faseId === fase.id}
                  onClick={() => {
                    setFaseId(fase.id);
                    setSubetapa(fase.subetapas?.[0] ?? '');
                  }}
                  className={`card-tactile w-full p-3.5 text-left cursor-pointer ${
                    faseId === fase.id ? 'bg-mint border-mint-active-b' : 'bg-card'
                  }`}
                >
                  <div className="font-extrabold">{fase.titulo}</div>
                  <div className="text-sm text-ink-muted">{fase.descricao}</div>
                </button>
              ))}
            </div>

            {activeFase?.subetapas && activeFase.subetapas.length > 0 && (
              <div className="space-y-2">
                <span className="font-bold text-sm block">Subetapa</span>
                <div className="flex flex-wrap gap-2">
                  {activeFase.subetapas.map((item) => (
                    <button
                      key={item}
                      type="button"
                      aria-pressed={subetapa === item}
                      onClick={() => setSubetapa(item)}
                      className={`btn-pill ${
                        subetapa === item
                          ? 'bg-sky-pastel text-ink border-sky-pastel-b'
                          : 'bg-card text-ink border-soft-border'
                      }`}
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="card-tactile p-5 space-y-4">
            <h2 className="text-lg font-extrabold m-0">2. Modo de Conforto Sensorial</h2>
            <div className="space-y-2">
              <button
                type="button"
                aria-pressed={modoVisual === 'mesa-3d'}
                onClick={() => setModoVisual('mesa-3d')}
                className={`card-tactile w-full p-3.5 text-left cursor-pointer ${
                  modoVisual === 'mesa-3d' ? 'bg-mint border-mint-active-b' : 'bg-card'
                }`}
              >
                <div className="font-extrabold">Modo Mesa 3D (Base Universal)</div>
                <div className="text-sm text-ink-muted">Cena 3D sobre mesa virtual calma, sem câmera.</div>
              </button>

              <button
                type="button"
                aria-pressed={modoVisual === 'webar'}
                onClick={() => setModoVisual('webar')}
                className={`card-tactile w-full p-3.5 text-left cursor-pointer ${
                  modoVisual === 'webar' ? 'bg-mint border-mint-active-b' : 'bg-card'
                }`}
              >
                <div className="font-extrabold">Modo WebAR Portátil</div>
                <div className="text-sm text-ink-muted">
                  Projeção local na mesa física com fallback automático para Mesa 3D.
                </div>
              </button>

              <button
                type="button"
                aria-pressed={modoVisual === 'vr-box'}
                onClick={() => setModoVisual('vr-box')}
                className={`card-tactile w-full p-3.5 text-left cursor-pointer ${
                  modoVisual === 'vr-box' ? 'bg-mint border-mint-active-b' : 'bg-card'
                }`}
              >
                <div className="font-extrabold">Modo Binóculo VR (Opcional)</div>
                <div className="text-sm text-ink-muted">
                  Uso breve (3 a 5 min), sem alça na cabeça e cenário estacionário.
                </div>
              </button>
            </div>

            {modoVisual === 'vr-box' && (
              <label className="flex items-start gap-3 p-3 rounded-xl bg-yellow/40 border-2 border-yellow-b cursor-pointer">
                <input
                  type="checkbox"
                  checked={vrAceito}
                  onChange={(e) => setVrAceito(e.target.checked)}
                  className="mt-1 w-5 h-5"
                />
                <span className="text-sm font-bold">
                  Protocolo de Aceitação VR: confirmei ausência de desconforto sensorial e o adulto acompanhará a criança sem prender o visor na cabeça.
                </span>
              </label>
            )}
          </div>
        </section>

        <section className="card-tactile p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-extrabold m-0">Prévia do Bottom HUD (Interação em 2 passos)</h2>
              <p className="text-sm text-ink-muted m-0">
                O HUD adapta as casas decimais conforme a grandeza do exercício.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {[
                { val: 24, label: 'Número 24' },
                { val: 123, label: 'Número 123' },
                { val: 1234, label: 'Número 1234' }
              ].map((item) => (
                <button
                  key={item.val}
                  type="button"
                  aria-pressed={previewNumber === item.val}
                  onClick={() => {
                    setPreviewNumber(item.val);
                    setActiveSlotId(null);
                  }}
                  className={`btn-pill ${
                    previewNumber === item.val
                      ? 'bg-amber text-ink border-amber-b'
                      : 'bg-card text-ink border-soft-border'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-card border-2 border-soft-border flex flex-wrap items-center justify-between gap-3">
            <span className="font-bold text-base">{placedMessage}</span>
            <button
              type="button"
              onClick={() => {
                if (!activeSlotId) {
                  setPlacedMessage('Passo 1: primeiro selecione uma peça no HUD azul abaixo.');
                  return;
                }
                setPlacedMessage(`Passo 2 confirmado: você colocou "${activeSlotId}" na área de atividade.`);
                setActiveSlotId(null);
              }}
              className="btn-pill bg-mint-active text-ink border-mint-active-b"
            >
              Confirmar na área de destino
            </button>
          </div>

          <div className="pt-8">
            <BottomHud
              slots={hudSlots}
              activeSlotId={activeSlotId}
              onSelectSlot={(id) => setActiveSlotId((prev) => (prev === id ? null : id))}
            />
          </div>

          <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
            {modoVisual === 'vr-box' && !vrAceito && (
              <span className="text-sm font-bold text-ink-muted">
                Marque o Protocolo de Aceitação VR acima para iniciar no Modo Binóculo.
              </span>
            )}
            <button
              type="button"
              disabled={modoVisual === 'vr-box' && !vrAceito}
              onClick={() => onStartActivity({ faseId, subetapa, modoVisual })}
              className="btn-pill bg-mint-active text-ink border-mint-active-b text-base min-w-[14rem] disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Iniciar atividade →
            </button>
          </div>
        </section>
      </div>
    </main>
  );
}
