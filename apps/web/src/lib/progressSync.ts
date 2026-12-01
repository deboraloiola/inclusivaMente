import type { SaveProgressoInput } from '@inclusivamente/shared';
import { api } from './api';

const PENDING_SYNC_KEY = 'inclusivamente_progress_pending_sync';

export interface CachedFaseProgress {
  subetapa?: string;
  exemplosConcluidos: number;
  concluido: boolean;
  atualizadoEm: string;
}

export type SyncStatus = 'online' | 'offline-pending' | 'synced';

let onlineListenerBound = false;

function getProgressCacheKey(alunoId: string): string {
  return `inclusivamente_progress_${alunoId}`;
}

function dispatchSyncStatus(status: SyncStatus): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent<SyncStatus>('inclusivamente:sync-status', { detail: status }));
}

function readPendingQueue(): SaveProgressoInput[] {
  if (typeof localStorage === 'undefined') return [];
  try {
    const raw = localStorage.getItem(PENDING_SYNC_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as SaveProgressoInput[]) : [];
  } catch {
    return [];
  }
}

function writePendingQueue(items: SaveProgressoInput[]): void {
  if (typeof localStorage === 'undefined') return;
  try {
    if (items.length === 0) {
      localStorage.removeItem(PENDING_SYNC_KEY);
    } else {
      localStorage.setItem(PENDING_SYNC_KEY, JSON.stringify(items));
    }
  } catch {
    return;
  }
}

function ensureOnlineListener(): void {
  if (onlineListenerBound || typeof window === 'undefined') return;
  onlineListenerBound = true;
  window.addEventListener('online', () => {
    void flushPendingProgressSync();
  });
}

export function readLocalProgressCache(alunoId: string): Record<string, CachedFaseProgress> {
  if (typeof localStorage === 'undefined') return {};
  try {
    const raw = localStorage.getItem(getProgressCacheKey(alunoId));
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    return parsed as Record<string, CachedFaseProgress>;
  } catch {
    return {};
  }
}

export function hasPendingProgressSync(): boolean {
  return readPendingQueue().length > 0;
}

export async function enqueueProgressSync(payload: SaveProgressoInput): Promise<void> {
  ensureOnlineListener();
  try {
    await api.saveProgresso(payload);
  } catch {
    const queue = readPendingQueue();
    const key = `${payload.alunoId}:${payload.moduloId}:${payload.faseId}`;
    const nextQueue = queue.filter(
      (item) => `${item.alunoId}:${item.moduloId}:${item.faseId}` !== key
    );
    nextQueue.push(payload);
    writePendingQueue(nextQueue);
    dispatchSyncStatus('offline-pending');
  }
}

export async function flushPendingProgressSync(): Promise<void> {
  ensureOnlineListener();
  const queue = readPendingQueue();
  if (queue.length === 0) return;

  const remaining: SaveProgressoInput[] = [];
  for (const item of queue) {
    try {
      await api.saveProgresso(item);
    } catch {
      remaining.push(item);
    }
  }

  writePendingQueue(remaining);
  if (remaining.length === 0) {
    dispatchSyncStatus('synced');
  } else {
    dispatchSyncStatus('offline-pending');
  }
}

export async function loadRemoteProgressCache(
  alunoId: string
): Promise<Record<string, CachedFaseProgress>> {
  ensureOnlineListener();
  const local = readLocalProgressCache(alunoId);
  if (!alunoId || alunoId === 'local-preview' || typeof localStorage === 'undefined') {
    return local;
  }

  try {
    const res = await api.getProgresso(alunoId);
    const merged: Record<string, CachedFaseProgress> = { ...local };
    for (const row of res.progresso) {
      const key = `${row.moduloId}:${row.faseId}`;
      const existing = merged[key];
      merged[key] = {
        subetapa: existing?.subetapa,
        exemplosConcluidos: Math.max(existing?.exemplosConcluidos ?? 0, row.exemplosConcluidos),
        concluido: Boolean(existing?.concluido || row.concluido),
        atualizadoEm: row.atualizadoEm ?? existing?.atualizadoEm ?? new Date().toISOString()
      };
    }
    try {
      localStorage.setItem(getProgressCacheKey(alunoId), JSON.stringify(merged));
    } catch {
      return merged;
    }
    return merged;
  } catch {
    return local;
  }
}
