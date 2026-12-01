import type {
  CreateAlunoInput,
  EducadorPublico,
  LoginInput,
  ModuloPlanoConfig,
  PerfilAlunoDTO,
  PreferenciaSensorialInput,
  RegisterInput,
  SaveProgressoInput,
  UpdateAlunoInput,
  UpdateEducadorInput
} from '@inclusivamente/shared';

export interface ConfiguracaoAtividadeDTO {
  moduloId: string;
  faseId: string;
  ritmo: string;
  parametros: Record<string, unknown>;
  atualizadoEm: string;
}

export interface ProgressoAlunoDTO {
  alunoId: string;
  moduloId: string;
  faseId: string;
  exemplosConcluidos: number;
  concluido: boolean;
  atualizadoEm: string;
}

export interface SessaoUsoDTO {
  id: string;
  alunoId: string;
  iniciadaEm: string;
  encerradaEm: string | null;
}

export interface SessaoArDTO {
  id: string;
  sessaoUsoId: string;
  modoVisual: 'mesa-3d' | 'webar' | 'vr-box';
  fallbackAcionado: boolean;
  iniciadaEm: string;
  encerradaEm: string | null;
}

export type DesempenhoPeriodo = '7d' | '30d' | 'all';

export interface EvolucaoModuloDTO {
  moduloId: string;
  titulo: string;
  fasesConcluidas: number;
  totalFases: number;
  percentual: number;
  atividadesNoPeriodo: number;
}

export interface ResultadoAtividadeDTO {
  id: string;
  moduloId: string;
  faseId: string;
  tentativas: number;
  tempoSegundos: number;
  dicasUsadas: number;
  concluido: boolean;
  registradoEm: string;
}

export interface DesempenhoAlunoDTO {
  periodo: DesempenhoPeriodo;
  atividadesRealizadas: number;
  taxaAcertos: number;
  tempoUsoMinutos: number;
  evolucaoPorModulo: EvolucaoModuloDTO[];
  ultimasAtividades: ResultadoAtividadeDTO[];
}

export interface ConquistaAlunoDTO {
  id: string;
  titulo: string;
  descricao: string;
  desbloqueada: boolean;
  desbloqueadaEm: string | null;
}

const API_BASE = (import.meta.env?.PUBLIC_API_URL ?? '').replace(/\/$/, '');

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      ...options,
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers ?? {})
      }
    });
  } catch {
    throw new Error('Não foi possível conectar ao servidor. Verifique se a API está ligada.');
  }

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

  updateEducador: (payload: UpdateEducadorInput) =>
    request<{ educador: EducadorPublico }>('/api/auth/me', {
      method: 'PATCH',
      body: JSON.stringify(payload)
    }),

  deleteAccount: (confirmacao: string) =>
    request<{ ok: boolean }>('/api/auth/me', {
      method: 'DELETE',
      body: JSON.stringify({ confirmacao })
    }),

  listAlunos: () => request<{ alunos: PerfilAlunoDTO[] }>('/api/alunos'),

  createAluno: (payload: CreateAlunoInput) =>
    request<{ aluno: PerfilAlunoDTO }>('/api/alunos', {
      method: 'POST',
      body: JSON.stringify(payload)
    }),

  updateAluno: (alunoId: string, payload: UpdateAlunoInput) =>
    request<{ aluno: PerfilAlunoDTO }>(`/api/alunos/${alunoId}`, {
      method: 'PATCH',
      body: JSON.stringify(payload)
    }),

  deleteAluno: (alunoId: string) =>
    request<{ ok: boolean }>(`/api/alunos/${alunoId}`, {
      method: 'DELETE'
    }),

  getPreferencias: (alunoId: string) =>
    request<{ preferencias: PreferenciaSensorialInput }>(`/api/alunos/${alunoId}/preferencias`),

  savePreferencias: (alunoId: string, payload: PreferenciaSensorialInput) =>
    request<{ preferencias: PreferenciaSensorialInput }>(`/api/alunos/${alunoId}/preferencias`, {
      method: 'PUT',
      body: JSON.stringify(payload)
    }),

  getConfiguracoes: (alunoId: string) =>
    request<{ configuracoes: ConfiguracaoAtividadeDTO[] }>(`/api/alunos/${alunoId}/configuracoes`),

  saveConfiguracaoModulo: (alunoId: string, moduloId: string, payload: ModuloPlanoConfig) =>
    request<{ configuracao: ConfiguracaoAtividadeDTO }>(
      `/api/alunos/${alunoId}/configuracoes/${moduloId}`,
      {
        method: 'PUT',
        body: JSON.stringify(payload)
      }
    ),

  getProgresso: (alunoId: string) =>
    request<{ progresso: ProgressoAlunoDTO[] }>(`/api/progresso/${alunoId}`),

  saveProgresso: (payload: SaveProgressoInput) =>
    request<{ progresso: ProgressoAlunoDTO; novasConquistas?: string[] }>('/api/progresso', {
      method: 'POST',
      body: JSON.stringify(payload)
    }),

  getDesempenho: (alunoId: string, periodo: DesempenhoPeriodo = 'all') =>
    request<{ desempenho: DesempenhoAlunoDTO }>(
      `/api/alunos/${alunoId}/desempenho?periodo=${periodo}`
    ),

  getConquistas: (alunoId: string) =>
    request<{ conquistas: ConquistaAlunoDTO[] }>(`/api/alunos/${alunoId}/conquistas`),

  startSessao: (alunoId: string) =>
    request<{ sessao: SessaoUsoDTO }>('/api/sessoes', {
      method: 'POST',
      body: JSON.stringify({ alunoId })
    }),

  endSessao: (sessaoId: string) =>
    request<{ ok: boolean }>(`/api/sessoes/${sessaoId}/encerrar`, {
      method: 'PATCH'
    }),

  logSessaoAr: (payload: {
    sessaoUsoId: string;
    modoVisual: 'mesa-3d' | 'webar' | 'vr-box';
    fallbackAcionado: boolean;
  }) =>
    request<{ sessaoAr: SessaoArDTO }>('/api/sessoes-ar', {
      method: 'POST',
      body: JSON.stringify(payload)
    })
};
