import React from 'react';
import { SensoryProvider, useSensory } from '../../context/SensoryContext';
import { BackIcon, CheckIcon, VolumeIcon, VolumeMuteIcon } from '../hud/AppIcons';
import { ThemeSelector } from './ThemeSelector';

function SettingsContent() {
  const { prefs, updatePrefs, speak, stopSpeech, syncStatus } = useSensory();

  return (
    <main className="min-h-screen bg-studio text-ink px-5 py-8 flex flex-col items-center">
      <div className="w-full max-w-4xl space-y-6">
        <nav className="flex flex-wrap items-center justify-between gap-3" aria-label="Navegação">
          <a
            href="/"
            className="btn-pill bg-cream text-ink border-soft-border no-underline"
          >
            <BackIcon />
            <span>Voltar</span>
          </a>
          <span className="text-sm font-semibold text-ink-muted">
            {syncStatus === 'synced'
              ? 'Salvo na nuvem'
              : syncStatus === 'offline-pending'
              ? 'Salvo localmente (aguardando rede)'
              : 'Salvo neste dispositivo'}
          </span>
        </nav>

        <header className="space-y-1.5">
          <h1 className="text-2xl sm:text-3xl font-extrabold m-0">Configurações de Acessibilidade</h1>
          <p className="text-ink-muted m-0 max-w-[58ch]">
            Ajuste fonte, contraste e áudio conforme o conforto sensorial da criança.
          </p>
        </header>

        <section className="card-tactile p-6 space-y-5">
          <div className="space-y-1">
            <h2 className="text-lg font-extrabold m-0">Estilo visual do aplicativo</h2>
            <p className="text-sm text-ink-muted m-0 max-w-[58ch]">
              Escolha a estética mais confortável para a criança entre Padrão, Cartoon e Flat.
            </p>
          </div>
          <ThemeSelector
            value={prefs.temaVisual}
            onChange={(temaVisual) => updatePrefs({ temaVisual })}
            variant="settings"
          />
        </section>

        <section className="card-tactile p-6 space-y-5">
          <h2 className="text-lg font-extrabold m-0">Conforto visual e leitura</h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <button
              type="button"
              aria-pressed={prefs.openDyslexic}
              onClick={() => updatePrefs({ openDyslexic: !prefs.openDyslexic })}
              className={`card-tactile p-5 text-left flex flex-col justify-between gap-4 min-h-[8rem] cursor-pointer ${
                prefs.openDyslexic ? 'bg-mint border-mint-active-b' : 'bg-card'
              }`}
            >
              <div>
                <div className="font-extrabold text-base">Fonte OpenDyslexic</div>
                <p className="text-sm text-ink-muted m-0 mt-1.5">
                  Letras arredondadas com base reforçada para facilitar a leitura.
                </p>
              </div>
              <span className="badge-choice-state inline-flex items-center gap-1.5 font-extrabold">
                {prefs.openDyslexic ? (
                  <>
                    <CheckIcon />
                    <span>Ativada</span>
                  </>
                ) : (
                  'Desativada'
                )}
              </span>
            </button>

            <button
              type="button"
              aria-pressed={prefs.lowSensory}
              onClick={() => updatePrefs({ lowSensory: !prefs.lowSensory })}
              className={`card-tactile p-5 text-left flex flex-col justify-between gap-4 min-h-[8rem] cursor-pointer ${
                prefs.lowSensory ? 'bg-mint border-mint-active-b' : 'bg-card'
              }`}
            >
              <div>
                <div className="font-extrabold text-base">Modo Low-Sensory</div>
                <p className="text-sm text-ink-muted m-0 mt-1.5">
                  Cores mais suaves e transições reduzidas. Desativa o Alto Contraste.
                </p>
              </div>
              <span className="badge-choice-state inline-flex items-center gap-1.5 font-extrabold">
                {prefs.lowSensory ? (
                  <>
                    <CheckIcon />
                    <span>Ativado</span>
                  </>
                ) : (
                  'Desativado'
                )}
              </span>
            </button>

            <button
              type="button"
              aria-pressed={prefs.highContrast}
              onClick={() => updatePrefs({ highContrast: !prefs.highContrast })}
              className={`card-tactile p-5 text-left flex flex-col justify-between gap-4 min-h-[8rem] cursor-pointer ${
                prefs.highContrast ? 'bg-mint border-mint-active-b' : 'bg-card'
              }`}
            >
              <div>
                <div className="font-extrabold text-base">Alto Contraste</div>
                <p className="text-sm text-ink-muted m-0 mt-1.5">
                  Fundo escuro confortável com letras claras. Desativa o Low-Sensory.
                </p>
              </div>
              <span className="badge-choice-state inline-flex items-center gap-1.5 font-extrabold">
                {prefs.highContrast ? (
                  <>
                    <CheckIcon />
                    <span>Ativado</span>
                  </>
                ) : (
                  'Desativado'
                )}
              </span>
            </button>
          </div>

          <div className="card-tactile bg-card p-5">
            <div className="text-sm font-bold text-ink-muted mb-1.5">Pré-visualização do texto</div>
            <p className="m-0 text-lg font-bold max-w-[58ch]">
              Quanto é 2 + 3? Conte os bloquinhos com calma no seu ritmo.
            </p>
          </div>
        </section>

        <section className="card-tactile p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-extrabold m-0">Áudio e leitura em voz alta (TTS)</h2>
            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                aria-pressed={prefs.ttsAtivo}
                onClick={() => updatePrefs({ ttsAtivo: !prefs.ttsAtivo })}
                className={`btn-pill ${
                  prefs.ttsAtivo ? 'bg-mint-active text-ink border-mint-active-b' : 'bg-card text-ink border-soft-border'
                }`}
              >
                <VolumeIcon />
                <span>{prefs.ttsAtivo ? 'Leitura por voz: Ligada' : 'Leitura por voz: Desligada'}</span>
              </button>
              <button
                type="button"
                onClick={() => speak('Olá! Vamos aprender matemática juntos, no seu ritmo.')}
                className="btn-pill bg-hud-blue text-[#FAF7F2] border-hud-blue-b"
              >
                <VolumeIcon />
                <span>Testar voz</span>
              </button>
              <button
                type="button"
                onClick={stopSpeech}
                className="btn-pill bg-card text-ink border-soft-border"
              >
                <VolumeMuteIcon />
                <span>Silenciar agora</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <label className="card-tactile bg-card p-5 flex flex-col gap-2">
              <span className="font-bold">Volume de efeitos ({prefs.volEfeitos}%)</span>
              <input
                type="range"
                min={0}
                max={100}
                value={prefs.volEfeitos}
                onChange={(e) => updatePrefs({ volEfeitos: Number(e.target.value) })}
                className="w-full min-h-[2.75rem]"
              />
            </label>

            <label className="card-tactile bg-card p-5 flex flex-col gap-2">
              <span className="font-bold">Volume de música ({prefs.volMusica}%)</span>
              <input
                type="range"
                min={0}
                max={100}
                value={prefs.volMusica}
                onChange={(e) => updatePrefs({ volMusica: Number(e.target.value) })}
                className="w-full min-h-[2.75rem]"
              />
            </label>

            <label className="card-tactile bg-card p-5 flex flex-col gap-2">
              <span className="font-bold">Volume da voz ({prefs.volVoz}%)</span>
              <input
                type="range"
                min={0}
                max={100}
                value={prefs.volVoz}
                onChange={(e) => updatePrefs({ volVoz: Number(e.target.value) })}
                className="w-full min-h-[2.75rem]"
              />
            </label>
          </div>
        </section>
      </div>
    </main>
  );
}

export function SettingsView() {
  return (
    <SensoryProvider>
      <SettingsContent />
    </SensoryProvider>
  );
}
