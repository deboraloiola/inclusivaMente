import type React from 'react';
import { useId } from 'react';
import { useSensory } from '../../context/SensoryContext';
import { syncBackgroundMusic } from '../../lib/bgMusic';
import { playUiSound } from '../../lib/uiSounds';
import { SwitchToggle } from '../hud/SwitchToggle';

export function SensorySwitchesList() {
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

  const accentColor = isHighContrast
    ? '#FFE838'
    : tema === 'gradient-glow'
    ? '#47C978'
    : tema === 'flat'
    ? '#39A96B'
    : tema === 'cartoon'
    ? '#2E7A26'
    : '#218358';

  const statusBannerStyle = (): React.CSSProperties => {
    if (isHighContrast) {
      return {
        backgroundColor: '#1B2027',
        border: '1.5px solid #FFE838',
        color: '#FAF7F2'
      };
    }
    if (tema === 'gradient-glow') {
      return {
        backgroundColor: 'rgba(71, 201, 120, 0.14)',
        border: '1px solid rgba(71, 201, 120, 0.36)',
        color: '#FAF7F2'
      };
    }
    if (syncStatus === 'offline-pending') {
      return {
        backgroundColor: '#FBF1D9',
        border: '1.5px solid #D9B76C',
        color: '#3D2B1F'
      };
    }
    return {
      backgroundColor: '#E6F3EC',
      border: '1.5px solid #9ECAB3',
      color: '#264436'
    };
  };

  const rowStyle = getRowStyle();

  const volumeControls: Array<{
    key: 'volVoz' | 'volEfeitos' | 'volMusica';
    label: string;
    value: number;
  }> = [
    { key: 'volVoz', label: 'Volume da voz', value: prefs.volVoz },
    { key: 'volEfeitos', label: 'Volume dos efeitos', value: prefs.volEfeitos },
    { key: 'volMusica', label: 'Volume da música', value: prefs.volMusica }
  ];

  return (
    <div className="space-y-3">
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

      <div
        style={rowStyle}
        className="flex items-center justify-between gap-4 p-4 rounded-2xl"
      >
        <div className="space-y-0.5">
          <div id={`${baseId}-enunciado`} className="font-extrabold text-[0.95rem]">
            Enunciados abertos por padrão
          </div>
          <p className="text-sm m-0" style={{ color: mutedColor }}>
            Mostra a pergunta da atividade aberta automaticamente ao entrar na tela.
          </p>
        </div>
        <SwitchToggle
          checked={prefs.enunciadoAbertoPorPadrao}
          ariaLabelledBy={`${baseId}-enunciado`}
          onChange={(next) => updatePrefs({ enunciadoAbertoPorPadrao: next })}
        />
      </div>

      <div
        style={rowStyle}
        className="flex items-center justify-between gap-4 p-4 rounded-2xl"
      >
        <div className="space-y-0.5">
          <div id={`${baseId}-tts`} className="font-extrabold text-[0.95rem]">
            Leitura de voz (TTS)
          </div>
          <p className="text-sm m-0" style={{ color: mutedColor }}>
            Lê em voz alta os enunciados e dicas das atividades.
          </p>
        </div>
        <SwitchToggle
          checked={prefs.ttsAtivo}
          ariaLabelledBy={`${baseId}-tts`}
          onChange={(next) => updatePrefs({ ttsAtivo: next })}
        />
      </div>

      <div style={rowStyle} className="p-4 rounded-2xl space-y-3.5">
        <div className="flex items-center justify-between gap-3">
          <div id={`${baseId}-mute-all`} className="font-extrabold text-[0.95rem]">
            Controles de áudio
          </div>
          <label className="inline-flex items-center gap-2 text-xs font-bold cursor-pointer">
            <span style={{ color: mutedColor }}>Silenciar tudo</span>
            <SwitchToggle
              checked={prefs.volEfeitos === 0 && prefs.volMusica === 0 && prefs.volVoz === 0 && !prefs.ttsAtivo}
              ariaLabel="Silenciar todos os sons"
              onChange={(muteAll) => {
                if (muteAll) {
                  updatePrefs({ volEfeitos: 0, volMusica: 0, volVoz: 0, ttsAtivo: false });
                  syncBackgroundMusic(0, prefs.lowSensory);
                } else {
                  updatePrefs({ volEfeitos: 70, volMusica: 0, volVoz: 85 });
                }
              }}
            />
          </label>
        </div>
        <div className="space-y-3">
          {volumeControls.map(({ key, label, value }) => {
            const sliderId = `${baseId}-${key}`;
            return (
              <div key={key} className="space-y-1">
                <div className="flex items-center justify-between gap-2 text-sm font-bold">
                  <label htmlFor={sliderId}>{label}</label>
                  <span style={{ color: mutedColor }}>{value}%</span>
                </div>
                <input
                  id={sliderId}
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={value}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={value}
                  aria-valuetext={`${value}%`}
                  onChange={(event) => {
                    const nextValue = Number(event.target.value);
                    updatePrefs({ [key]: nextValue });
                    if (key === 'volMusica') {
                      syncBackgroundMusic(nextValue, prefs.lowSensory);
                    } else if (key === 'volEfeitos' && nextValue > 0) {
                      playUiSound('click', { volume: nextValue, lowSensory: prefs.lowSensory });
                    }
                  }}
                  style={{ accentColor }}
                  className="w-full h-2 rounded-lg cursor-pointer"
                />
              </div>
            );
          })}
        </div>
      </div>

      <div
        role="status"
        aria-live="polite"
        style={statusBannerStyle()}
        className="px-4 py-2.5 rounded-xl text-sm font-bold"
      >
        {syncStatus === 'offline-pending'
          ? 'Modo offline ativo. Suas alterações serão sincronizadas assim que a conexão retornar.'
          : 'Preferências salvas automaticamente'}
      </div>
    </div>
  );
}
