import { z } from 'zod';

export const FAIXAS_ETARIAS = ['4-5', '6-7', '8-9', '10-12'] as const;
export const AVATAR_IDS = ['coruja', 'raposa', 'tartaruga', 'panda', 'coelho'] as const;

export const createAlunoSchema = z.object({
  nomeApelido: z.string().trim().min(2, 'Informe o nome ou apelido da criança').max(60),
  faixaEtaria: z.enum(FAIXAS_ETARIAS),
  avatarId: z.enum(AVATAR_IDS).default('coruja'),
  consentimentoLgpd: z.literal(true, {
    errorMap: () => ({ message: 'Aceite o termo de consentimento LGPD para cadastrar o perfil' })
  }),
  versaoTermo: z.string().trim().min(1).default('1.0')
});

export const updateAlunoSchema = z.object({
  nomeApelido: z.string().trim().min(2).max(60).optional(),
  faixaEtaria: z.enum(FAIXAS_ETARIAS).optional(),
  avatarId: z.enum(AVATAR_IDS).optional()
});

export type CreateAlunoInput = z.infer<typeof createAlunoSchema>;
export type UpdateAlunoInput = z.infer<typeof updateAlunoSchema>;

export interface PerfilAlunoDTO {
  id: string;
  nomeApelido: string;
  faixaEtaria: (typeof FAIXAS_ETARIAS)[number];
  avatarId: (typeof AVATAR_IDS)[number];
  criadoEm: string;
}
