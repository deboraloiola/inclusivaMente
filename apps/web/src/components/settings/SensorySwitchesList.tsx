import type React from 'react';
import { useId } from 'react';
import { useSensory } from '../../context/SensoryContext';
import { SwitchToggle } from '../hud/SwitchToggle';

export function SensorySwitchesList() {
  const { prefs, updatePrefs } = useSensory();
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
    </div>
  );
}
