import React from 'react';
import {
  CentenaPlate,
  DezenaRod,
  MilharCube,
  UnidadeBlock
} from './GoldenBeadVisuals';

export interface HudSlotItem {
  id: string;
  label: string;
  visual: React.ReactNode;
  disabled?: boolean;
}

interface BottomHudProps {
  slots: HudSlotItem[];
  activeSlotId: string | null;
  onSelectSlot: (slotId: string) => void;
  floating?: boolean;
  ariaLabel?: string;
}

export function getDecimalHudSlots(targetNumber: number): HudSlotItem[] {
  const slots: HudSlotItem[] = [
    { id: 'unidade', label: 'unidade', visual: <UnidadeBlock /> }
  ];
  if (targetNumber >= 10) {
    slots.push({ id: 'dezena', label: 'dezena', visual: <DezenaRod /> });
  }
  if (targetNumber >= 100) {
    slots.push({ id: 'centena', label: 'centena', visual: <CentenaPlate /> });
  }
  if (targetNumber >= 1000) {
    slots.push({ id: 'milhar', label: 'milhar', visual: <MilharCube /> });
  }
  return slots;
}

export function BottomHud({
  slots,
  activeSlotId,
  onSelectSlot,
  floating = true,
  ariaLabel = 'Peças disponíveis para selecionar'
}: BottomHudProps) {
  const containerClass = floating
    ? 'fixed bottom-2 left-1/2 -translate-x-1/2 z-20 w-[calc(100%-1rem)] max-w-2xl rounded-2xl shadow-xl pointer-events-auto'
    : 'w-full rounded-2xl pointer-events-auto';

  return (
    <nav
      className={`hud-deck px-2.5 py-2 sm:px-4 sm:py-3 ${containerClass}`}
      aria-label={ariaLabel}
      onClick={(e) => e.stopPropagation()}
    >
      <div className="flex flex-nowrap sm:flex-wrap items-end justify-start sm:justify-center gap-2 sm:gap-4 overflow-x-auto sm:overflow-visible pt-2">
        {slots.map((slot) => {
          const isActive = activeSlotId === slot.id;
          return (
            <button
              key={slot.id}
              type="button"
              disabled={slot.disabled}
              aria-pressed={isActive}
              onClick={(e) => {
                e.stopPropagation();
                onSelectSlot(slot.id);
              }}
              className={`hud-slot shrink-0 flex flex-col items-center justify-between px-2.5 pt-2 pb-1.5 ${
                isActive ? 'is-active' : ''
              } ${slot.disabled ? 'opacity-45 cursor-not-allowed' : ''}`}
            >
              {isActive && (
                <span className="absolute -top-2.5 right-1.5 px-2 py-0.5 rounded-full text-[0.7rem] font-extrabold bg-[#FAF7F2] text-[#1D6B49] border-2 border-[#1A6E47] shadow-sm z-30">
                  Ativo ✓
                </span>
              )}
              <div className="w-full flex-1 flex items-center justify-center overflow-visible">
                {slot.visual}
              </div>
              <span className="hud-label text-[0.95rem] sm:text-[1.1rem] font-extrabold tracking-tight leading-none pt-1">
                {slot.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
