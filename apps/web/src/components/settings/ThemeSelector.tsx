import React from 'react';
import type { TemaVisual } from '@inclusivamente/shared';
import { CheckIcon } from '../hud/AppIcons';
import { CartoonPaperCard } from '../cartoon/CartoonCanvas';

interface ThemeSelectorProps {
  value: TemaVisual;
  onChange: (tema: TemaVisual) => void;
  variant?: 'onboarding' | 'settings';
}

export function ThemeSelector({ value, onChange }: ThemeSelectorProps) {
  const isPadrao = value === 'padrao';
  const isCartoon = value === 'cartoon';
  const isFlat = value === 'flat';
  const isGradientGlow = value === 'gradient-glow';

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5" role="group" aria-label="Escolha o tema visual">
      <button
        type="button"
        aria-pressed={isPadrao}
        onClick={() => onChange('padrao')}
        style={{
          backgroundColor: isPadrao ? '#DDF0E4' : '#FAF7F2',
          border: `2px solid ${isPadrao ? '#218358' : '#C9BEB0'}`,
          borderBottomWidth: '4px',
          borderRadius: '1.25rem',
          fontFamily: "'Lexend', 'Atkinson Hyperlegible', system-ui, sans-serif",
          color: '#2D3138'
        }}
        className="p-4 text-left flex flex-col justify-between gap-3 cursor-pointer transition-transform hover:-translate-y-0.5"
      >
        <div className="space-y-3">
          <div
            aria-hidden="true"
            className="w-full h-16 rounded-xl p-2 flex items-end justify-between gap-2 overflow-hidden"
            style={{ background: '#EAE4DA' }}
          >
            <div
              className="flex-1 h-9 px-2.5 flex items-center gap-1.5"
              style={{
                backgroundColor: '#FAF7F2',
                border: '2px solid #C9BEB0',
                borderRadius: '0.85rem',
                boxShadow: '0 3px 0 #C9BEB0'
              }}
            >
              <span className="w-4 h-4 rounded-full shrink-0" style={{ backgroundColor: '#5DD39E' }} />
              <span className="h-2 flex-1 rounded-full bg-[#2D3138]/25" />
            </div>
          </div>

          <div className="space-y-1">
            <div
              className="font-extrabold text-base"
              style={{ fontFamily: "'Lexend', system-ui, sans-serif", color: '#2D3138' }}
            >
              Padrão
            </div>
            <p className="text-sm m-0 leading-snug" style={{ color: '#525B66' }}>
              Tons pastéis calmos com contraste suave e geometria limpa.
            </p>
          </div>
        </div>

        <span
          className="badge-choice-state inline-flex items-center gap-1.5 font-extrabold"
          style={{ color: isPadrao ? '#1D6B49' : '#2D3138' }}
        >
          {isPadrao ? (
            <>
              <CheckIcon />
              <span>Selecionado</span>
            </>
          ) : (
            'Escolher tema'
          )}
        </span>
      </button>

      <CartoonPaperCard
        seed={1091}
        tintRgba={isCartoon ? 'rgba(116, 198, 110, 0.28)' : 'rgba(246, 195, 78, 0.22)'}
        scribbleColor={isCartoon ? 'rgba(69, 168, 71, 0.3)' : 'rgba(240, 122, 40, 0.28)'}
        tilt="-0.5deg"
        onClick={() => onChange('cartoon')}
        className="!min-h-0 !p-4 gap-3"
      >
        <div
          className="relative z-10 space-y-3"
          style={{ fontFamily: "'Patrick Hand', 'Gaegu', cursive", color: '#2D2A26' }}
        >
          <div
            aria-hidden="true"
            className="w-full h-16 rounded-xl p-2 flex items-end justify-between gap-2 overflow-hidden"
            style={{
              background: 'linear-gradient(180deg, #7EB5E4 0%, #98C6EC 70%, #5EA847 70%, #6BB552 100%)'
            }}
          >
            <div
              className="flex-1 h-9 px-2.5 flex items-center gap-1.5"
              style={{
                backgroundColor: '#FFFDF8',
                border: '2.5px solid #2D2A26',
                borderRadius: '18px 13px 19px 14px / 14px 18px 14px 18px',
                boxShadow: '3px 4px 0 rgba(45, 42, 38, 0.25)'
              }}
            >
              <span className="w-4 h-4 rounded-full shrink-0" style={{ backgroundColor: '#F07A28' }} />
              <span className="h-2 flex-1 rounded-full bg-[#2D2A26]/25" />
            </div>
          </div>

          <div className="space-y-1">
            <div
              className="text-xl leading-tight"
              style={{ fontFamily: "'Caveat Brush', 'Gaegu', cursive", color: '#2B2723' }}
            >
              Cartoon
            </div>
            <p className="text-[1rem] m-0 leading-snug" style={{ color: '#464039' }}>
              Traço ilustrado estilo caderno de desenho com céu azul e cores vivas.
            </p>
          </div>
        </div>

        <span
          className="badge-choice-state relative z-10 inline-flex items-center gap-1.5 font-bold"
          style={{
            fontFamily: "'Gaegu', 'Patrick Hand', cursive",
            fontSize: '1.22rem',
            color: isCartoon ? '#2E7A26' : '#2E6F9E'
          }}
        >
          {isCartoon ? (
            <>
              <CheckIcon />
              <span>Selecionado</span>
            </>
          ) : (
            'Escolher tema'
          )}
        </span>
      </CartoonPaperCard>

      <button
        type="button"
        aria-pressed={isFlat}
        onClick={() => onChange('flat')}
        style={{
          backgroundColor: isFlat ? '#DFF5E8' : '#FFFDF5',
          border: 'none',
          borderRadius: '28px',
          boxShadow: isFlat ? '0 8px 0 #89C9A5' : '0 8px 0 #D6CCB8',
          fontFamily: "'Nunito', 'Fredoka', system-ui, sans-serif",
          color: '#3D2B1F'
        }}
        className="relative overflow-hidden text-left flex flex-col justify-between cursor-pointer transition-transform hover:-translate-y-1"
      >
        <div className="scout-ribbon w-full" aria-hidden="true" />
        <div className="p-4 flex-1 flex flex-col justify-between gap-3">
          <div className="space-y-3">
            <div
              aria-hidden="true"
              className="w-full h-16 rounded-2xl p-2 flex items-end justify-between gap-2 overflow-hidden"
              style={{
                background: 'linear-gradient(180deg, #C2F0FF 0%, #C2F0FF 54%, #A3C867 54%, #A3C867 100%)'
              }}
            >
              <div
                className="flex-1 h-9 px-2.5 flex items-center gap-1.5"
                style={{
                  backgroundColor: '#FFFDF5',
                  borderRadius: '1.25rem',
                  boxShadow: '0 4px 0 #D6CCB8'
                }}
              >
                <span className="w-4 h-4 rounded-full shrink-0" style={{ backgroundColor: '#FFD633' }} />
                <span className="h-2 flex-1 rounded-full bg-[#3D2B1F]/25" />
              </div>
            </div>

            <div className="space-y-1">
              <div
                className="font-bold text-lg leading-tight"
                style={{ fontFamily: "'Fredoka', 'Nunito', system-ui, sans-serif", color: '#3D2B1F' }}
              >
                Flat
              </div>
              <p className="text-sm m-0 leading-snug" style={{ color: '#6B5647' }}>
                Clube geométrico bem arredondado com botões tátil-brinquedo sem contorno.
              </p>
            </div>
          </div>

          <span
            className="badge-choice-state inline-flex items-center gap-1.5 font-bold"
            style={{ color: isFlat ? '#26593D' : '#1E78D8' }}
          >
            {isFlat ? (
              <>
                <CheckIcon />
                <span>Selecionado</span>
              </>
            ) : (
              'Escolher tema'
            )}
          </span>
        </div>
      </button>

      <button
        type="button"
        aria-pressed={isGradientGlow}
        onClick={() => onChange('gradient-glow')}
        style={{
          background: 'linear-gradient(180deg, #350D68 0%, #290855 100%)',
          border: `2px solid ${isGradientGlow ? '#F7B928' : 'rgba(207, 194, 232, 0.34)'}`,
          borderRadius: '26px',
          boxShadow: isGradientGlow
            ? '0 10px 26px rgba(247, 185, 40, 0.28), 0 4px 0 #D69811'
            : '0 10px 24px rgba(14, 3, 36, 0.36)',
          fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif",
          color: '#FFFFFF'
        }}
        className="p-4 text-left flex flex-col justify-between gap-3 cursor-pointer transition-transform hover:-translate-y-1"
      >
        <div className="space-y-3">
          <div
            aria-hidden="true"
            className="w-full h-16 rounded-2xl p-2 flex items-end justify-between gap-2 overflow-hidden relative"
            style={{
              background: 'linear-gradient(135deg, #4C1D8A 0%, #290855 100%)',
              border: '1px solid rgba(207, 194, 232, 0.24)'
            }}
          >
            <div
              className="flex-1 h-9 px-2.5 flex items-center gap-1.5"
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.12)',
                border: '1.5px solid rgba(207, 194, 232, 0.3)',
                borderRadius: '0.85rem'
              }}
            >
              <span className="w-4 h-4 rounded-full shrink-0" style={{ backgroundColor: '#F7B928' }} />
              <span className="w-3.5 h-3.5 rounded-md shrink-0" style={{ backgroundColor: '#A368FF' }} />
              <span className="w-3.5 h-3.5 rounded-md shrink-0" style={{ backgroundColor: '#47C978' }} />
              <span className="h-2 flex-1 rounded-full bg-white/30" />
            </div>
          </div>

          <div className="space-y-1">
            <div
              className="font-bold text-lg leading-tight"
              style={{ fontFamily: "'Fredoka', 'Plus Jakarta Sans', system-ui, sans-serif", color: '#FFFFFF' }}
            >
              Gradient &amp; Glow
            </div>
            <p className="text-sm m-0 leading-snug" style={{ color: '#CFC2E8' }}>
              Roxo profundo com brilho suave, botões âmbar e cards vibrantes.
            </p>
          </div>
        </div>

        <span
          className="badge-choice-state inline-flex items-center gap-1.5 font-extrabold"
          style={{ color: isGradientGlow ? '#FFE838' : '#F7B928' }}
        >
          {isGradientGlow ? (
            <>
              <CheckIcon />
              <span>Selecionado</span>
            </>
          ) : (
            'Escolher tema'
          )}
        </span>
      </button>
    </div>
  );
}
