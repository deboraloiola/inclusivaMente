import { z } from 'zod';

export const preferenciaSensorialSchema = z
  .object({
    lowSensory: z.boolean().default(false),
    highContrast: z.boolean().default(false),
    openDyslexic: z.boolean().default(false),
    volEfeitos: z.number().int().min(0).max(100).default(70),
    volMusica: z.number().int().min(0).max(100).default(0),
    volVoz: z.number().int().min(0).max(100).default(85),
    ttsAtivo: z.boolean().default(false)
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
  volEfeitos: 70,
  volMusica: 0,
  volVoz: 85,
  ttsAtivo: false
};
