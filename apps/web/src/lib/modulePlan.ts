import type {
  FasePlanoItem,
  ModoSensorialVisual,
  ModuloCatalogo,
  ModuloPlanoConfig,
  RitmoAtividade
} from '@inclusivamente/shared';
import { isIosDevice, shouldDefaultToWebAr } from './xrSupport';

const PHASES_WITH_3D_AR = new Set([
  'seriacao-sim-nao',
  'seriacao-2-cilindros',
  'seriacao-3-cilindros',
  'seriacao-4-cilindros',
  'dourado-exploracao',
  'cachorros-casinha',
  'casinha-nivel-1',
  'casinha-nivel-2',
  'casinha-nivel-3',
  'decimal-dourado',
  'decimal-abaco',
  'geometria-planificacao',
  'geometria-faces'
]);

export function faseSupports3dAr(fase: ModuloCatalogo['fases'][number]): boolean {
  const candidate = fase as ModuloCatalogo['fases'][number] & {
    suporta3d?: boolean;
    suportaAr?: boolean;
  };
  if (typeof candidate.suporta3d === 'boolean' || typeof candidate.suportaAr === 'boolean') {
    return Boolean(candidate.suporta3d || candidate.suportaAr);
  }
  return PHASES_WITH_3D_AR.has(fase.id);
}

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

function isValidRitmo(value: unknown): value is RitmoAtividade {
  return value === 'padrao' || value === 'lento';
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

function mergeWithCatalog(
  saved: Partial<ModuloPlanoConfig>,
  modulo: ModuloCatalogo
): ModuloPlanoConfig {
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
          : catalogFase.id.startsWith('seriacao-')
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
      ...(catalogFase.id.startsWith('seriacao-') ? { comCor: true } : {})
    });
  }

  const defaultModoVisual: ModoSensorialVisual = shouldDefaultToWebAr() ? 'webar' : 'mesa-3d';
  const resolvedModoVisual: ModoSensorialVisual = isIosDevice()
    ? 'mesa-3d'
    : isValidModoVisual(saved.modoVisual)
      ? saved.modoVisual
      : defaultModoVisual;

  return {
    moduloId: modulo.id,
    modoVisual: resolvedModoVisual,
    ritmo: isValidRitmo(saved.ritmo) ? saved.ritmo : 'padrao',
    fases: ensureAtLeastOneActive(mergedFases)
  };
}

export function getDefaultModuloPlan(modulo: ModuloCatalogo): ModuloPlanoConfig {
  return {
    moduloId: modulo.id,
    modoVisual: shouldDefaultToWebAr() ? 'webar' : 'mesa-3d',
    ritmo: 'padrao',
    fases: modulo.fases.map((fase) => ({
      faseId: fase.id,
      ativa: true,
      subetapa: fase.subetapas?.[0] ?? '',
      ...(fase.id.startsWith('seriacao-') ? { comCor: true } : {})
    }))
  };
}

export function hasSavedModuloPlan(alunoId: string, moduloId: string): boolean {
  if (typeof localStorage === 'undefined') return false;
  try {
    const raw = localStorage.getItem(getStorageKey(alunoId));
    if (!raw) return false;
    const parsed: unknown = JSON.parse(raw);
    return extractSavedPlan(parsed, moduloId) !== null;
  } catch {
    return false;
  }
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

    return mergeWithCatalog(saved, modulo);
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
    ritmo: isValidRitmo(plan.ritmo) ? plan.ritmo : 'padrao',
    fases: ensureAtLeastOneActive(plan.fases)
  };

  plansByModule[normalized.moduloId] = normalized;
  try {
    localStorage.setItem(key, JSON.stringify(plansByModule));
  } catch {
    return;
  }
}

export async function syncModuloPlansFromRemote(
  alunoId: string,
  modulos: ModuloCatalogo[]
): Promise<void> {
  if (!alunoId || alunoId === 'local-preview' || typeof localStorage === 'undefined') return;
  try {
    const { api } = await import('./api');
    const res = await api.getConfiguracoes(alunoId);
    const moduloById = new Map(modulos.map((m) => [m.id, m]));
    for (const row of res.configuracoes) {
      if (row.faseId !== '__plano__') continue;
      const modulo = moduloById.get(row.moduloId);
      if (!modulo) continue;
      const params = row.parametros as Partial<ModuloPlanoConfig>;
      const merged = mergeWithCatalog(
        {
          ...params,
          moduloId: modulo.id,
          ritmo: isValidRitmo(row.ritmo) ? row.ritmo : params.ritmo
        },
        modulo
      );
      saveModuloPlan(alunoId, merged);
    }
  } catch {
    return;
  }
}

export async function saveModuloPlanRemote(
  alunoId: string,
  modulo: ModuloCatalogo,
  plan: ModuloPlanoConfig
): Promise<void> {
  const normalized = mergeWithCatalog(plan, modulo);
  saveModuloPlan(alunoId, normalized);
  if (!alunoId || alunoId === 'local-preview') return;
  try {
    const { api } = await import('./api');
    await api.saveConfiguracaoModulo(alunoId, modulo.id, normalized);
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
