import { z } from 'zod';

export const TEMAS_VISUAIS = ['padrao', 'cartoon', 'flat', 'gradient-glow'] as const;
export type TemaVisual = (typeof TEMAS_VISUAIS)[number];

export const preferenciaSensorialSchema = z
  .object({
    lowSensory: z.boolean().default(false),
    highContrast: z.boolean().default(false),
    openDyslexic: z.boolean().default(false),
    temaVisual: z.enum(TEMAS_VISUAIS).default('flat'),
    volEfeitos: z.number().int().min(0).max(100).default(70),
    volMusica: z.number().int().min(0).max(100).default(100),
    volVoz: z.number().int().min(0).max(100).default(85),
    ttsAtivo: z.boolean().default(false),
    enunciadoAbertoPorPadrao: z.boolean().default(true)
  })
  .refine((data) => !(data.lowSensory && data.highContrast), {
    message: 'Modo Low-Sensory e Alto Contraste não podem ficar ativos juntos',
    path: ['highContrast']
  });

export type PreferenciaSensorialInput = z.infer<typeof preferenciaSensorialSchema>;

export const DEFAULT_PREFERENCIAS: PreferenciaSensorialInput = {
  lowSensory: false,
  highContrast: false,
  openDyslexic: false,
  temaVisual: 'flat',
  volEfeitos: 70,
  volMusica: 100,
  volVoz: 85,
  ttsAtivo: false,
  enunciadoAbertoPorPadrao: true
};
