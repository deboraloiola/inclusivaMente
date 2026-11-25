import { z } from 'zod';

export const saveProgressoSchema = z.object({
  alunoId: z.string().min(1),
  moduloId: z.string().min(1).max(50),
  faseId: z.string().min(1).max(60),
  exemplosConcluidos: z.number().int().min(0).max(3),
  concluido: z.boolean()
});

export type SaveProgressoInput = z.infer<typeof saveProgressoSchema>;
