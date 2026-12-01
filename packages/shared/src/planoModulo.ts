import { z } from 'zod';
import type { ModoSensorialVisual } from './modulos.js';

export const MODOS_VISUAIS_PLANO = ['mesa-3d', 'webar'] as const;
export const RITMOS_ATIVIDADE = ['padrao', 'lento'] as const;
export type RitmoAtividade = (typeof RITMOS_ATIVIDADE)[number];

export const fasePlanoItemSchema = z.object({
  faseId: z.string().min(1),
  ativa: z.boolean(),
  subetapa: z.string(),
  comCor: z.boolean().optional()
});

export interface FasePlanoItem {
  faseId: string;
  ativa: boolean;
  subetapa: string;
  comCor?: boolean;
}

export const moduloPlanoConfigSchema = z.object({
  moduloId: z.string().min(1),
  modoVisual: z.enum(MODOS_VISUAIS_PLANO),
  ritmo: z.enum(RITMOS_ATIVIDADE).default('padrao'),
  fases: z.array(fasePlanoItemSchema).min(1)
});

export interface ModuloPlanoConfig {
  moduloId: string;
  modoVisual: ModoSensorialVisual;
  ritmo?: RitmoAtividade;
  fases: FasePlanoItem[];
}
