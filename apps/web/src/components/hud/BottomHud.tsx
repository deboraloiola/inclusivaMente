import React from 'react';
import { playUiSound } from '../../lib/uiSounds';
import { CelebrationBunnyPeek } from './CelebrationBunnyPeek';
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
  celebrating?: boolean;
  onContinue?: () => void;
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
  celebrating = false,
  onContinue,
  ariaLabel = 'Peças disponíveis para selecionar'
}: BottomHudProps) {
  const wrapperClass = floating
    ? 'fixed bottom-0 left-0 right-0 z-20 w-full pointer-events-auto overflow-visible'
    : 'relative w-full pointer-events-auto overflow-visible';

  return (
    <div className={wrapperClass}>
      <CelebrationBunnyPeek visible={celebrating} onContinue={onContinue} />
      <nav
        className="relative z-10 hud-deck px-2.5 py-2 sm:px-4 sm:py-3 w-full rounded-t-2xl rounded-b-none shadow-xl"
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
                  playUiSound('click');
                  onSelectSlot(slot.id);
                }}
                className={`hud-slot shrink-0 flex flex-col items-center justify-between px-2.5 pt-2 pb-1.5 ${
                  isActive ? 'is-active' : ''
                } ${slot.disabled ? 'opacity-45 cursor-not-allowed' : ''}`}
              >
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
    </div>
  );
}
