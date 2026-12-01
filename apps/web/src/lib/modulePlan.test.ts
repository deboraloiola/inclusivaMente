import { afterEach, beforeEach, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import type { FasePlanoItem, ModuloCatalogo } from '@inclusivamente/shared';
import {
  getActiveFasesSequence,
  getDefaultModuloPlan,
  loadModuloPlan,
  reorderFases,
  saveModuloPlan
} from './modulePlan.ts';

class MemoryStorage implements Storage {
  private store = new Map<string, string>();

  get length(): number {
    return this.store.size;
  }

  clear(): void {
    this.store.clear();
  }

  getItem(key: string): string | null {
    return this.store.has(key) ? this.store.get(key) ?? null : null;
  }

  key(index: number): string | null {
    return Array.from(this.store.keys())[index] ?? null;
  }

  removeItem(key: string): void {
    this.store.delete(key);
  }

  setItem(key: string, value: string): void {
    this.store.set(key, value);
  }
}

const SAMPLE_MODULO: ModuloCatalogo = {
  id: 'sistema-decimal',
  ordem: 4,
  titulo: '4. Sistema Decimal',
  subtitulo: 'Material Dourado, Ábaco e Ordem',
  corFundo: '#F6AD49',
  corBorda: '#D98B26',
  fases: [
    {
      id: 'decimal-dourado',
      titulo: 'Dezena e Unidade',
      descricao: 'Compor números no Material Dourado 3D'
    },
    {
      id: 'decimal-abaco',
      titulo: 'Ábaco 3D',
      descricao: 'Representar unidade, dezena e centena'
    },
    {
      id: 'decimal-cilindros',
      titulo: 'Cilindros de Ordem',
      descricao: 'Comparar grandezas decimais',
      subetapas: ['1, 2, 3, 4', '1, 10, 100, 1000', 'Aleatório']
    }
  ]
};

describe('modulePlan helpers', () => {
  let storage: MemoryStorage;

  beforeEach(() => {
    storage = new MemoryStorage();
    Object.defineProperty(globalThis, 'localStorage', {
      value: storage,
      configurable: true,
      writable: true
    });
  });

  afterEach(() => {
    storage.clear();
  });

  it('reorderFases reordena sem mutar o array original', () => {
    const fases: FasePlanoItem[] = [
      { faseId: 'a', ativa: true, subetapa: '' },
      { faseId: 'b', ativa: true, subetapa: '' },
      { faseId: 'c', ativa: false, subetapa: '' }
    ];

    const reordered = reorderFases(fases, 2, 0);
    assert.deepEqual(
      reordered.map((f) => f.faseId),
      ['c', 'a', 'b']
    );
    assert.deepEqual(
      fases.map((f) => f.faseId),
      ['a', 'b', 'c']
    );

    const outOfBounds = reorderFases(fases, -1, 1);
    assert.deepEqual(outOfBounds, fases);
  });

  it('loadModuloPlan faz merge seguro com catálogo e garante ao menos 1 fase ativa', () => {
    storage.setItem(
      'inclusivamente_module_plan_aluno-1',
      JSON.stringify({
        'sistema-decimal': {
          moduloId: 'sistema-decimal',
          modoVisual: 'webar',
          fases: [
            { faseId: 'fase-removida', ativa: true, subetapa: '' },
            { faseId: 'decimal-cilindros', ativa: false, subetapa: '1, 10, 100, 1000' },
            { faseId: 'decimal-dourado', ativa: false, subetapa: '' }
          ]
        }
      })
    );

    const loaded = loadModuloPlan('aluno-1', SAMPLE_MODULO);
    assert.equal(loaded.moduloId, 'sistema-decimal');
    assert.equal(loaded.modoVisual, 'webar');
    assert.deepEqual(
      loaded.fases.map((f) => f.faseId),
      ['decimal-cilindros', 'decimal-dourado', 'decimal-abaco']
    );
    assert.equal(loaded.fases[0].subetapa, '1, 10, 100, 1000');
    assert.equal(loaded.fases[2].ativa, true);
  });

  it('loadModuloPlan reativa a primeira fase quando todas as fases salvas estão inativas', () => {
    storage.setItem(
      'inclusivamente_module_plan_aluno-2',
      JSON.stringify({
        'sistema-decimal': {
          moduloId: 'sistema-decimal',
          modoVisual: 'mesa-3d',
          fases: [
            { faseId: 'decimal-dourado', ativa: false, subetapa: '' },
            { faseId: 'decimal-abaco', ativa: false, subetapa: '' },
            { faseId: 'decimal-cilindros', ativa: false, subetapa: 'invalida' }
          ]
        }
      })
    );

    const loaded = loadModuloPlan('aluno-2', SAMPLE_MODULO);
    assert.equal(loaded.fases.some((f) => f.ativa), true);
    assert.equal(loaded.fases[0].ativa, true);
    assert.equal(loaded.fases[2].subetapa, '1, 2, 3, 4');
  });

  it('saveModuloPlan persiste em localStorage garantindo ao menos 1 fase ativa', () => {
    const plan = getDefaultModuloPlan(SAMPLE_MODULO);
    plan.modoVisual = 'webar';
    plan.fases = plan.fases.map((fase) => ({ ...fase, ativa: false }));

    saveModuloPlan('aluno-3', plan);

    const loaded = loadModuloPlan('aluno-3', SAMPLE_MODULO);
    assert.equal(loaded.modoVisual, 'webar');
    assert.equal(loaded.fases[0].ativa, true);
    assert.equal(loaded.fases[1].ativa, false);
  });

  it('saveModuloPlan não lança exceção quando localStorage.setItem falha', () => {
    const failingStorage: Storage = {
      length: 0,
      clear: () => {},
      getItem: () => null,
      key: () => null,
      removeItem: () => {},
      setItem: () => {
        throw new Error('QuotaExceededError');
      }
    };

    Object.defineProperty(globalThis, 'localStorage', {
      value: failingStorage,
      configurable: true,
      writable: true
    });

    const plan = getDefaultModuloPlan(SAMPLE_MODULO);
    assert.doesNotThrow(() => saveModuloPlan('aluno-privado', plan));
  });

  it('getActiveFasesSequence retorna somente as fases ativas na ordem definida', () => {
    const plan = {
      moduloId: 'sistema-decimal',
      modoVisual: 'mesa-3d' as const,
      fases: [
        { faseId: 'decimal-cilindros', ativa: true, subetapa: 'Aleatório' },
        { faseId: 'decimal-abaco', ativa: false, subetapa: '' },
        { faseId: 'decimal-dourado', ativa: true, subetapa: '' }
      ]
    };

    const active = getActiveFasesSequence(plan);
    assert.deepEqual(
      active.map((f) => f.faseId),
      ['decimal-cilindros', 'decimal-dourado']
    );
  });
});
