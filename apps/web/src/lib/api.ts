import type {
  CreateAlunoInput,
  EducadorPublico,
  LoginInput,
  PerfilAlunoDTO,
  PreferenciaSensorialInput,
  RegisterInput,
  SaveProgressoInput
} from '@inclusivamente/shared';

const API_BASE = (import.meta.env.PUBLIC_API_URL ?? 'http://localhost:3001').replace(/\/$/, '');

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers ?? {})
    }
  });

  const data = (await response.json().catch(() => ({}))) as T & { error?: string };
  if (!response.ok) {
    throw new Error(data.error ?? 'Erro na comunicação com o servidor');
  }
  return data;
}

export const api = {
  register: (payload: RegisterInput) =>
    request<{ educador: EducadorPublico }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload)
    }),

  login: (payload: LoginInput) =>
    request<{ educador: EducadorPublico }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload)
    }),

  logout: () =>
    request<{ ok: boolean }>('/api/auth/logout', {
      method: 'POST'
    }),

  me: () => request<{ educador: EducadorPublico }>('/api/auth/me'),

  listAlunos: () => request<{ alunos: PerfilAlunoDTO[] }>('/api/alunos'),

  createAluno: (payload: CreateAlunoInput) =>
    request<{ aluno: PerfilAlunoDTO }>('/api/alunos', {
      method: 'POST',
      body: JSON.stringify(payload)
    }),

  getPreferencias: (alunoId: string) =>
    request<{ preferencias: PreferenciaSensorialInput }>(`/api/alunos/${alunoId}/preferencias`),

  savePreferencias: (alunoId: string, payload: PreferenciaSensorialInput) =>
    request<{ preferencias: PreferenciaSensorialInput }>(`/api/alunos/${alunoId}/preferencias`, {
      method: 'PUT',
      body: JSON.stringify(payload)
    }),

  getProgresso: (alunoId: string) =>
    request<{ progresso: unknown[] }>(`/api/progresso/${alunoId}`),

  saveProgresso: (payload: SaveProgressoInput) =>
    request<{ progresso: unknown }>('/api/progresso', {
      method: 'POST',
      body: JSON.stringify(payload)
    })
};
