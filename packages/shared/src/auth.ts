import { z } from 'zod';

export const TIPOS_PERFIL = ['educador', 'responsavel'] as const;
export type TipoPerfil = (typeof TIPOS_PERFIL)[number];

export const registerSchema = z.object({
  nome: z.string().trim().min(2, 'Informe seu nome completo').max(100),
  email: z.string().trim().email('Informe um e-mail válido').toLowerCase(),
  senha: z.string().min(6, 'A senha precisa ter pelo menos 6 caracteres').max(128),
  tipoPerfil: z.enum(TIPOS_PERFIL).default('educador')
});

export const loginSchema = z.object({
  email: z.string().trim().email('Informe um e-mail válido').toLowerCase(),
  senha: z.string().min(1, 'Informe sua senha')
});

export const updateEducadorSchema = z.object({
  nome: z.string().trim().min(2).max(100).optional(),
  email: z.string().trim().email().toLowerCase().optional(),
  senha: z.string().min(6).max(128).optional(),
  tipoPerfil: z.enum(TIPOS_PERFIL).optional()
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type UpdateEducadorInput = z.infer<typeof updateEducadorSchema>;

export interface EducadorPublico {
  id: string;
  nome: string;
  email: string;
  tipoPerfil: TipoPerfil;
  criadoEm: string;
}
