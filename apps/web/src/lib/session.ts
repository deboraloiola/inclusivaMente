import type { PerfilAlunoDTO } from '@inclusivamente/shared';

const SELECTED_ALUNO_KEY = 'inclusivamente_selected_aluno';
const LOCAL_ALUNOS_KEY = 'inclusivamente_local_alunos';
const ONBOARDING_DONE_KEY = 'inclusivamente_onboarding_done';

export function getSavedAluno(): PerfilAlunoDTO | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(SELECTED_ALUNO_KEY);
    return raw ? (JSON.parse(raw) as PerfilAlunoDTO) : null;
  } catch {
    return null;
  }
}

export function saveSelectedAluno(aluno: PerfilAlunoDTO | null) {
  if (typeof window === 'undefined') return;
  if (!aluno) {
    localStorage.removeItem(SELECTED_ALUNO_KEY);
    return;
  }
  localStorage.setItem(SELECTED_ALUNO_KEY, JSON.stringify(aluno));
}

export function getLocalAlunos(): PerfilAlunoDTO[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(LOCAL_ALUNOS_KEY);
    return raw ? (JSON.parse(raw) as PerfilAlunoDTO[]) : [];
  } catch {
    return [];
  }
}

export function saveLocalAluno(aluno: PerfilAlunoDTO): PerfilAlunoDTO[] {
  const existing = getLocalAlunos().filter((a) => a.id !== aluno.id);
  const updated = [aluno, ...existing];
  if (typeof window !== 'undefined') {
    localStorage.setItem(LOCAL_ALUNOS_KEY, JSON.stringify(updated));
  }
  return updated;
}

export function removeLocalAluno(alunoId: string): PerfilAlunoDTO[] {
  const updated = getLocalAlunos().filter((a) => a.id !== alunoId);
  if (typeof window !== 'undefined') {
    localStorage.setItem(LOCAL_ALUNOS_KEY, JSON.stringify(updated));
  }
  return updated;
}

export function isOnboardingDone(): boolean {
  if (typeof window === 'undefined') return false;
  return localStorage.getItem(ONBOARDING_DONE_KEY) === 'true';
}

export function markOnboardingDone() {
  if (typeof window === 'undefined') return;
  localStorage.setItem(ONBOARDING_DONE_KEY, 'true');
}
