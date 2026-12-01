import type {
  FasePlanoItem,
  ModoSensorialVisual,
  ModuloCatalogo,
  ModuloPlanoConfig
} from '@inclusivamente/shared';

function getStorageKey(alunoId: string): string {
  return `inclusivamente_module_plan_${alunoId}`;
}

function ensureAtLeastOneActive(fases: FasePlanoItem[]): FasePlanoItem[] {
  if (fases.length === 0) return [];
  const hasActive = fases.some((fase) => fase.ativa);
  if (hasActive) {
    return fases.map((fase) => ({ ...fase }));
  }
  return fases.map((fase, index) => (index === 0 ? { ...fase, ativa: true } : { ...fase }));
}

function isValidModoVisual(value: unknown): value is ModoSensorialVisual {
  return value === 'mesa-3d' || value === 'webar';
}

function extractSavedPlan(parsed: unknown, moduloId: string): Partial<ModuloPlanoConfig> | null {
  if (!parsed || typeof parsed !== 'object') return null;
  const record = parsed as Record<string, unknown>;
  if (record.moduloId === moduloId && Array.isArray(record.fases)) {
    return record as Partial<ModuloPlanoConfig>;
  }
  const byModule = record[moduloId];
  if (byModule && typeof byModule === 'object') {
    return byModule as Partial<ModuloPlanoConfig>;
  }
  return null;
}

export function getDefaultModuloPlan(modulo: ModuloCatalogo): ModuloPlanoConfig {
  return {
    moduloId: modulo.id,
    modoVisual: 'mesa-3d',
    fases: modulo.fases.map((fase) => ({
      faseId: fase.id,
      ativa: true,
      subetapa: fase.subetapas?.[0] ?? '',
      ...(fase.id === 'seriacao-cilindros' ? { comCor: true } : {})
    }))
  };
}

export function loadModuloPlan(alunoId: string, modulo: ModuloCatalogo): ModuloPlanoConfig {
  const defaultPlan = getDefaultModuloPlan(modulo);
  if (typeof localStorage === 'undefined') {
    return defaultPlan;
  }

  try {
    const raw = localStorage.getItem(getStorageKey(alunoId));
    if (!raw) return defaultPlan;

    const parsed: unknown = JSON.parse(raw);
    const saved = extractSavedPlan(parsed, modulo.id);
    if (!saved) return defaultPlan;

    const catalogById = new Map(modulo.fases.map((fase) => [fase.id, fase]));
    const seen = new Set<string>();
    const mergedFases: FasePlanoItem[] = [];

    if (Array.isArray(saved.fases)) {
      for (const item of saved.fases) {
        if (!item || typeof item.faseId !== 'string') continue;
        const catalogFase = catalogById.get(item.faseId);
        if (!catalogFase || seen.has(item.faseId)) continue;
        seen.add(item.faseId);

        const subetapas = catalogFase.subetapas;
        const subetapa =
          subetapas && subetapas.length > 0
            ? typeof item.subetapa === 'string' && subetapas.includes(item.subetapa)
              ? item.subetapa
              : subetapas[0]
            : '';

        mergedFases.push({
          faseId: catalogFase.id,
          ativa: typeof item.ativa === 'boolean' ? item.ativa : true,
          subetapa,
          ...(typeof item.comCor === 'boolean'
            ? { comCor: item.comCor }
            : catalogFase.id === 'seriacao-cilindros'
            ? { comCor: true }
            : {})
        });
      }
    }

    for (const catalogFase of modulo.fases) {
      if (seen.has(catalogFase.id)) continue;
      mergedFases.push({
        faseId: catalogFase.id,
        ativa: true,
        subetapa: catalogFase.subetapas?.[0] ?? '',
        ...(catalogFase.id === 'seriacao-cilindros' ? { comCor: true } : {})
      });
    }

    return {
      moduloId: modulo.id,
      modoVisual: isValidModoVisual(saved.modoVisual) ? saved.modoVisual : 'mesa-3d',
      fases: ensureAtLeastOneActive(mergedFases)
    };
  } catch {
    return defaultPlan;
  }
}

export function saveModuloPlan(alunoId: string, plan: ModuloPlanoConfig): void {
  if (typeof localStorage === 'undefined') return;

  const key = getStorageKey(alunoId);
  let plansByModule: Record<string, ModuloPlanoConfig> = {};

  try {
    const raw = localStorage.getItem(key);
    if (raw) {
      const parsed: unknown = JSON.parse(raw);
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        const record = parsed as Record<string, unknown>;
        if (typeof record.moduloId === 'string' && Array.isArray(record.fases)) {
          plansByModule[record.moduloId] = record as unknown as ModuloPlanoConfig;
        } else {
          plansByModule = { ...(record as Record<string, ModuloPlanoConfig>) };
        }
      }
    }
  } catch {
    plansByModule = {};
  }

  const normalized: ModuloPlanoConfig = {
    moduloId: plan.moduloId,
    modoVisual: isValidModoVisual(plan.modoVisual) ? plan.modoVisual : 'mesa-3d',
    fases: ensureAtLeastOneActive(plan.fases)
  };

  plansByModule[normalized.moduloId] = normalized;
  try {
    localStorage.setItem(key, JSON.stringify(plansByModule));
  } catch {
    return;
  }
}

export function reorderFases(
  fases: FasePlanoItem[],
  fromIndex: number,
  toIndex: number
): FasePlanoItem[] {
  if (
    fromIndex === toIndex ||
    fromIndex < 0 ||
    toIndex < 0 ||
    fromIndex >= fases.length ||
    toIndex >= fases.length
  ) {
    return [...fases];
  }

  const next = [...fases];
  const [moved] = next.splice(fromIndex, 1);
  next.splice(toIndex, 0, moved);
  return next;
}

export function getActiveFasesSequence(plan: ModuloPlanoConfig): FasePlanoItem[] {
  return plan.fases.filter((fase) => fase.ativa);
}
