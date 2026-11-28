import React from 'react';
import { HudModel3D } from '../three/HudModel3D';
import {
  CentenaMesh,
  DezenaMesh,
  MilharMesh,
  UnidadeMesh
} from '../three/ProceduralGoldenBeads3D';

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
  ariaLabel?: string;
}

export function getDecimalHudSlots(targetNumber: number): HudSlotItem[] {
  const slots: HudSlotItem[] = [
    {
      id: 'unidade',
      label: 'unidade',
      visual: (
        <HudModel3D cameraPosition={[1.6, 1.4, 2.1]}>
          <UnidadeMesh position={[0, 0, 0]} scale={1.45} />
        </HudModel3D>
      )
    }
  ];
  if (targetNumber >= 10) {
    slots.push({
      id: 'dezena',
      label: 'dezena',
      visual: (
        <HudModel3D cameraPosition={[2.4, 1.6, 3.6]} tall>
          <DezenaMesh position={[0, 0.15, 0]} scale={0.95} />
        </HudModel3D>
      )
    });
  }
  if (targetNumber >= 100) {
    slots.push({
      id: 'centena',
      label: 'centena',
      visual: (
        <HudModel3D cameraPosition={[2.8, 3.2, 3.4]}>
          <CentenaMesh position={[0, 0, 0]} scale={0.85} />
        </HudModel3D>
      )
    });
  }
  if (targetNumber >= 1000) {
    slots.push({
      id: 'milhar',
      label: 'milhar',
      visual: (
        <HudModel3D cameraPosition={[3.2, 2.8, 3.6]}>
          <MilharMesh position={[0, 0, 0]} scale={0.82} />
        </HudModel3D>
      )
    });
  }
  return slots;
}

export function BottomHud({
  slots,
  activeSlotId,
  onSelectSlot,
  ariaLabel = 'Peças disponíveis para selecionar'
}: BottomHudProps) {
  return (
    <nav
      className="hud-deck w-full px-4 py-3.5"
      aria-label={ariaLabel}
    >
      <div className="flex flex-wrap items-end justify-center gap-3.5 sm:gap-4 overflow-visible">
        {slots.map((slot) => {
          const isActive = activeSlotId === slot.id;
          return (
            <button
              key={slot.id}
              type="button"
              disabled={slot.disabled}
              aria-pressed={isActive}
              onClick={() => onSelectSlot(slot.id)}
              className={`hud-slot flex flex-col items-center justify-between px-3 pt-2.5 pb-2 ${
                isActive ? 'is-active' : ''
              } ${slot.disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              {isActive && (
                <span className="absolute -top-3 right-2 px-2 py-0.5 rounded-full text-[0.72rem] font-extrabold bg-[#FAF7F2] text-[#1D6B49] border-2 border-[#1A6E47] shadow-sm z-40">
                  Ativo ✓
                </span>
              )}
              <span className="flex-1 flex items-center justify-center overflow-visible">
                {slot.visual}
              </span>
              <span className="hud-label text-[1.15rem] font-extrabold tracking-tight leading-none pt-1">
                {slot.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
