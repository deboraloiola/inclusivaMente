import React, { useId } from 'react';
import { SensoryProvider, useSensory } from '../../context/SensoryContext';
import { BackIcon } from '../hud/AppIcons';
import { SwitchToggle } from '../hud/SwitchToggle';

function SettingsContent() {
  const { prefs, updatePrefs, syncStatus } = useSensory();
  const baseId = useId();
  const tema = prefs.temaVisual;
  const isHighContrast = prefs.highContrast;

  const getRowStyle = (): React.CSSProperties => {
    if (isHighContrast) {
      return {
        backgroundColor: '#242A33',
        border: '1.5px solid #FFE838',
        color: '#FAF7F2'
      };
    }
    if (tema === 'gradient-glow') {
      return {
        backgroundColor: 'rgba(255, 255, 255, 0.08)',
        border: '1px solid rgba(207, 194, 232, 0.18)',
        color: '#FAF7F2'
      };
    }
    if (tema === 'flat') {
      return {
        backgroundColor: '#F4EDE0',
        border: 'none',
        color: '#3D2B1F'
      };
    }
    if (tema === 'cartoon') {
      return {
        backgroundColor: '#F8EFE0',
        border: '1.5px solid #3E3730',
        color: '#2D2A26'
      };
    }
    return {
      backgroundColor: '#FAF7F2',
      border: '1.5px solid #C9BEB0',
      color: '#2D3138'
    };
  };

  const mutedColor = isHighContrast
    ? '#D4DCE6'
    : tema === 'gradient-glow'
    ? '#CFC2E8'
    : tema === 'flat'
    ? '#6B5647'
    : tema === 'cartoon'
    ? '#464039'
    : '#525B66';

  const rowStyle = getRowStyle();

  return (
    <main className="min-h-screen bg-studio text-ink px-5 py-8 flex flex-col items-center">
      <div className="w-full max-w-3xl space-y-6">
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
          <h1 className="text-2xl sm:text-3xl font-extrabold m-0">Configurações</h1>
          <p className="text-ink-muted m-0 max-w-[58ch]">
            Ajuste o conforto visual e de leitura conforme a preferência da criança.
          </p>
        </header>

        <section className="card-tactile p-6 space-y-3">
          <div
            style={rowStyle}
            className="flex items-center justify-between gap-4 p-4 rounded-2xl"
          >
            <div className="space-y-0.5">
              <div id={`${baseId}-low`} className="font-extrabold text-[0.95rem]">
                Modo Low-Sensory
              </div>
              <p className="text-sm m-0" style={{ color: mutedColor }}>
                Suaviza saturação e reduz animações. Desativa o Alto Contraste.
              </p>
            </div>
            <SwitchToggle
              checked={prefs.lowSensory}
              ariaLabelledBy={`${baseId}-low`}
              onChange={(next) =>
                updatePrefs(next ? { lowSensory: true, highContrast: false } : { lowSensory: false })
              }
            />
          </div>

          <div
            style={rowStyle}
            className="flex items-center justify-between gap-4 p-4 rounded-2xl"
          >
            <div className="space-y-0.5">
              <div id={`${baseId}-contrast`} className="font-extrabold text-[0.95rem]">
                Alto Contraste
              </div>
              <p className="text-sm m-0" style={{ color: mutedColor }}>
                Fundo escuro confortável com alto contraste. Desativa o Low-Sensory.
              </p>
            </div>
            <SwitchToggle
              checked={prefs.highContrast}
              ariaLabelledBy={`${baseId}-contrast`}
              onChange={(next) =>
                updatePrefs(next ? { highContrast: true, lowSensory: false } : { highContrast: false })
              }
            />
          </div>

          <div
            style={rowStyle}
            className="flex items-center justify-between gap-4 p-4 rounded-2xl"
          >
            <div className="space-y-0.5">
              <div id={`${baseId}-dyslexia`} className="font-extrabold text-[0.95rem]">
                Fonte OpenDyslexic
              </div>
              <p className="text-sm m-0" style={{ color: mutedColor }}>
                Letras com base reforçada e espaçamento ampliado para leitura.
              </p>
            </div>
            <SwitchToggle
              checked={prefs.openDyslexic}
              ariaLabelledBy={`${baseId}-dyslexia`}
              onChange={(next) => updatePrefs({ openDyslexic: next })}
            />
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
