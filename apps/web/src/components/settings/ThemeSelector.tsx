import React from 'react';
import type { TemaVisual } from '@inclusivamente/shared';
import { CheckIcon } from '../hud/AppIcons';

interface ThemeOption {
  id: TemaVisual;
  titulo: string;
  descricao: string;
  previewBg: string;
  previewCardBg: string;
  previewAccent: string;
  previewBorder: string;
  previewRadius: string;
  previewShadow: string;
}

const THEME_OPTIONS: ThemeOption[] = [
  {
    id: 'padrao',
    titulo: 'Padrão',
    descricao: 'Tons pastéis calmos com contraste suave e geometria limpa.',
    previewBg: '#EAE4DA',
    previewCardBg: '#FAF7F2',
    previewAccent: '#5DD39E',
    previewBorder: '2px solid #C9BEB0',
    previewRadius: '0.85rem',
    previewShadow: '0 3px 0 #C9BEB0'
  },
  {
    id: 'cartoon',
    titulo: 'Cartoon',
    descricao: 'Traço ilustrado estilo caderno de desenho com céu azul e cores vivas.',
    previewBg: 'linear-gradient(180deg, #7EB5E4 0%, #98C6EC 70%, #9CC990 70%, #90C084 100%)',
    previewCardBg: '#FFFDF8',
    previewAccent: '#F07A28',
    previewBorder: '2.5px solid #2D2A26',
    previewRadius: '18px 13px 19px 14px / 14px 18px 14px 18px',
    previewShadow: '3px 4px 0 rgba(45, 42, 38, 0.25)'
  },
  {
    id: 'flat',
    titulo: 'Flat',
    descricao: 'Clube geométrico bem arredondado com botões tátil-brinquedo sem contorno.',
    previewBg: 'linear-gradient(180deg, #C2F0FF 0%, #C2F0FF 54%, #A3C867 54%, #A3C867 100%)',
    previewCardBg: '#FFFDF5',
    previewAccent: '#FFD633',
    previewBorder: '0px solid transparent',
    previewRadius: '1.25rem',
    previewShadow: '0 5px 0 #D6CCB8'
  }
];

interface ThemeSelectorProps {
  value: TemaVisual;
  onChange: (tema: TemaVisual) => void;
  variant?: 'onboarding' | 'settings';
}

export function ThemeSelector({
  value,
  onChange,
  variant = 'settings'
}: ThemeSelectorProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4" role="group" aria-label="Escolha o tema visual">
      {THEME_OPTIONS.map((option) => {
        const isSelected = value === option.id;
        return (
          <button
            key={option.id}
            type="button"
            aria-pressed={isSelected}
            onClick={() => onChange(option.id)}
            className={`card-tactile p-4 text-left flex flex-col justify-between gap-3 cursor-pointer transition-transform ${
              isSelected
                ? 'bg-mint text-ink border-mint-active-b ring-2 ring-mint-active-b'
                : variant === 'onboarding'
                ? 'bg-cream text-ink border-soft-border'
                : 'bg-card text-ink border-soft-border'
            }`}
          >
            <div className="space-y-3">
              <div
                aria-hidden="true"
                className="w-full h-16 rounded-xl p-2 flex items-end justify-between gap-2 overflow-hidden"
                style={{ background: option.previewBg }}
              >
                <div
                  className="flex-1 h-9 px-2.5 flex items-center gap-1.5"
                  style={{
                    backgroundColor: option.previewCardBg,
                    border: option.previewBorder,
                    borderRadius: option.previewRadius,
                    boxShadow: option.previewShadow
                  }}
                >
                  <span
                    className="w-4 h-4 rounded-full shrink-0"
                    style={{ backgroundColor: option.previewAccent }}
                  />
                  <span className="h-2 flex-1 rounded-full bg-[#2D3138]/25" />
                </div>
              </div>

              <div className="space-y-1">
                <div className="font-extrabold text-base text-ink">{option.titulo}</div>
                <p className="text-sm text-ink-muted m-0 leading-snug">{option.descricao}</p>
              </div>
            </div>

            <span className="inline-flex items-center gap-1.5 font-extrabold text-sm text-ink">
              {isSelected ? (
                <>
                  <CheckIcon />
                  <span>Selecionado</span>
                </>
              ) : (
                'Escolher tema'
              )}
            </span>
          </button>
        );
      })}
    </div>
  );
}
