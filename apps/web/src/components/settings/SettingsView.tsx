import React from 'react';
import { SensoryProvider, useSensory } from '../../context/SensoryContext';

function SettingsContent() {
  const { prefs, updatePrefs, speak, stopSpeech, syncStatus } = useSensory();

  return (
    <main className="min-h-screen bg-studio text-ink px-4 py-6 flex flex-col items-center">
      <div className="w-full max-w-4xl space-y-5">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-extrabold m-0">Configurações de Acessibilidade</h1>
            <p className="text-ink-muted m-0 mt-1 max-w-[58ch]">
              Ajuste fonte, contraste e áudio conforme o conforto sensorial da criança.
            </p>
          </div>
          <a
            href="/"
            className="btn-pill bg-cream text-ink border-soft-border no-underline"
          >
            ← Voltar para o início
          </a>
        </header>

        <section className="card-tactile p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-extrabold m-0">Conforto visual e leitura</h2>
            <span className="text-sm font-semibold text-ink-muted">
              {syncStatus === 'synced'
                ? 'Salvo na nuvem'
                : syncStatus === 'offline-pending'
                ? 'Salvo localmente (aguardando rede)'
                : 'Salvo neste dispositivo'}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <button
              type="button"
              aria-pressed={prefs.openDyslexic}
              onClick={() => updatePrefs({ openDyslexic: !prefs.openDyslexic })}
              className={`card-tactile p-4 text-left flex flex-col justify-between gap-3 min-h-[7.5rem] cursor-pointer ${
                prefs.openDyslexic ? 'bg-mint border-mint-active-b' : 'bg-card'
              }`}
            >
              <div>
                <div className="font-extrabold text-base">Fonte OpenDyslexic</div>
                <p className="text-sm text-ink-muted m-0 mt-1">
                  Letras arredondadas com base reforçada para facilitar a leitura.
                </p>
              </div>
              <span className="font-extrabold text-sm">
                {prefs.openDyslexic ? 'Ativada ✓' : 'Desativada'}
              </span>
            </button>

            <button
              type="button"
              aria-pressed={prefs.lowSensory}
              onClick={() => updatePrefs({ lowSensory: !prefs.lowSensory })}
              className={`card-tactile p-4 text-left flex flex-col justify-between gap-3 min-h-[7.5rem] cursor-pointer ${
                prefs.lowSensory ? 'bg-mint border-mint-active-b' : 'bg-card'
              }`}
            >
              <div>
                <div className="font-extrabold text-base">Modo Low-Sensory</div>
                <p className="text-sm text-ink-muted m-0 mt-1">
                  Cores mais suaves e transições reduzidas. Desativa o Alto Contraste.
                </p>
              </div>
              <span className="font-extrabold text-sm">
                {prefs.lowSensory ? 'Ativado ✓' : 'Desativado'}
              </span>
            </button>

            <button
              type="button"
              aria-pressed={prefs.highContrast}
              onClick={() => updatePrefs({ highContrast: !prefs.highContrast })}
              className={`card-tactile p-4 text-left flex flex-col justify-between gap-3 min-h-[7.5rem] cursor-pointer ${
                prefs.highContrast ? 'bg-mint border-mint-active-b' : 'bg-card'
              }`}
            >
              <div>
                <div className="font-extrabold text-base">Alto Contraste</div>
                <p className="text-sm text-ink-muted m-0 mt-1">
                  Fundo escuro confortável com letras claras. Desativa o Low-Sensory.
                </p>
              </div>
              <span className="font-extrabold text-sm">
                {prefs.highContrast ? 'Ativado ✓' : 'Desativado'}
              </span>
            </button>
          </div>

          <div className="card-tactile bg-card p-4">
            <div className="text-sm font-bold text-ink-muted mb-1">Pré-visualização do texto</div>
            <p className="m-0 text-lg font-bold max-w-[58ch]">
              Quanto é 2 + 3? Conte os bloquinhos com calma no seu ritmo.
            </p>
          </div>
        </section>

        <section className="card-tactile p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-extrabold m-0">Áudio e leitura em voz alta (TTS)</h2>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                aria-pressed={prefs.ttsAtivo}
                onClick={() => updatePrefs({ ttsAtivo: !prefs.ttsAtivo })}
                className={`btn-pill ${
                  prefs.ttsAtivo ? 'bg-mint-active text-ink border-mint-active-b' : 'bg-card text-ink border-soft-border'
                }`}
              >
                {prefs.ttsAtivo ? 'Leitura por voz: Ligada' : 'Leitura por voz: Desligada'}
              </button>
              <button
                type="button"
                onClick={() => speak('Olá! Vamos aprender matemática juntos, no seu ritmo.')}
                className="btn-pill bg-hud-blue text-[#FAF7F2] border-hud-blue-b"
              >
                Testar voz
              </button>
              <button
                type="button"
                onClick={stopSpeech}
                className="btn-pill bg-card text-ink border-soft-border"
              >
                Silenciar agora
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <label className="card-tactile bg-card p-4 flex flex-col gap-2">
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

            <label className="card-tactile bg-card p-4 flex flex-col gap-2">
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

            <label className="card-tactile bg-card p-4 flex flex-col gap-2">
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
