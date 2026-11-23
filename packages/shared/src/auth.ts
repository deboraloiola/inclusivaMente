import { z } from 'zod';

export const registerSchema = z.object({
  nome: z.string().trim().min(2, 'Informe seu nome completo').max(100),
  email: z.string().trim().email('Informe um e-mail válido').toLowerCase(),
  senha: z.string().min(6, 'A senha precisa ter pelo menos 6 caracteres').max(128)
});

export const loginSchema = z.object({
  email: z.string().trim().email('Informe um e-mail válido').toLowerCase(),
  senha: z.string().min(1, 'Informe sua senha')
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;

export interface EducadorPublico {
  id: string;
  nome: string;
  email: string;
  criadoEm: string;
}
