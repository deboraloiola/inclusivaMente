import type React from 'react';
import { useEffect, useId, useMemo, useState } from 'react';
import type {
  ModoSensorialVisual,
  ModuloCatalogo,
  ModuloPlanoConfig
} from '@inclusivamente/shared';
import { useSensory } from '../../context/SensoryContext';
import {
  getActiveFasesSequence,
  loadModuloPlan,
  reorderFases,
  saveModuloPlan
} from '../../lib/modulePlan';
import { CartoonCrayonButton } from '../cartoon/CartoonCanvas';
import { CheckIcon } from '../hud/AppIcons';
import { SwitchToggle } from '../hud/SwitchToggle';
import { ThemedModal } from './ThemedModal';

export interface ModuleTutorConfigModalProps {
  open: boolean;
  onClose: () => void;
  alunoId: string;
  modulo: ModuloCatalogo | null;
  onTestSequence?: (modulo: ModuloCatalogo, plan: ModuloPlanoConfig) => void;
}

type FaseCatalogo = ModuloCatalogo['fases'][number];

const PHASES_WITH_3D_AR = new Set([
  'seriacao-cilindros',
  'dourado-exploracao',
  'cachorros-casinha',
  'decimal-dourado',
  'decimal-abaco',
  'decimal-cilindros',
  'geometria-planificacao',
  'geometria-faces'
]);

function faseSupports3dAr(fase: FaseCatalogo): boolean {
  const candidate = fase as FaseCatalogo & { suporta3d?: boolean; suportaAr?: boolean };
  if (typeof candidate.suporta3d === 'boolean' || typeof candidate.suportaAr === 'boolean') {
    return Boolean(candidate.suporta3d || candidate.suportaAr);
  }
  return PHASES_WITH_3D_AR.has(fase.id);
}

export function ModuleTutorConfigModal({
  open,
  onClose,
  alunoId,
  modulo,
  onTestSequence
}: ModuleTutorConfigModalProps) {
  const { prefs } = useSensory();
  const baseId = useId();
  const radioGroupName = `${baseId}-modo-visual`;

  const tema = prefs.temaVisual;
  const isHighContrast = prefs.highContrast;

  const [plan, setPlan] = useState<ModuloPlanoConfig | null>(null);
  const [arSupported, setArSupported] = useState<boolean | null>(null);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);
  const [lastActiveWarning, setLastActiveWarning] = useState(false);

  useEffect(() => {
    if (!open || !modulo) {
      setPlan(null);
      setDragIndex(null);
      setDragOverIndex(null);
      setLastActiveWarning(false);
      return;
    }

    setPlan(loadModuloPlan(alunoId, modulo));
    setDragIndex(null);
    setDragOverIndex(null);
    setLastActiveWarning(false);
  }, [open, alunoId, modulo]);

  useEffect(() => {
    if (!open) return;

    let cancelled = false;
    async function checkAr() {
      if (typeof navigator === 'undefined' || !('xr' in navigator) || !navigator.xr) {
        if (!cancelled) setArSupported(false);
        return;
      }
      try {
        const supported = await navigator.xr.isSessionSupported('immersive-ar');
        if (!cancelled) setArSupported(supported);
      } catch {
        if (!cancelled) setArSupported(false);
      }
    }

    void checkAr();
    return () => {
      cancelled = true;
    };
  }, [open]);

  useEffect(() => {
    if (!open || !modulo || !plan) return;
    if (arSupported === false && plan.modoVisual === 'webar') {
      const fallbackPlan: ModuloPlanoConfig = {
        ...plan,
        modoVisual: 'mesa-3d'
      };
      setPlan(fallbackPlan);
      saveModuloPlan(alunoId, fallbackPlan);
    }
  }, [open, modulo, plan, arSupported, alunoId]);

  const faseCatalogMap = useMemo(() => {
    const map = new Map<string, FaseCatalogo>();
    if (!modulo) return map;
    for (const fase of modulo.fases) {
      map.set(fase.id, fase);
    }
    return map;
  }, [modulo]);

  const activeSequence = useMemo(() => {
    if (!plan) return [];
    return getActiveFasesSequence(plan);
  }, [plan]);

  const activeOrderByFaseId = useMemo(() => {
    const map = new Map<string, number>();
    activeSequence.forEach((item, idx) => {
      map.set(item.faseId, idx + 1);
    });
    return map;
  }, [activeSequence]);

  const hasActive3dPhase = useMemo(() => {
    return activeSequence.some((item) => {
      const fase = faseCatalogMap.get(item.faseId);
      return fase ? faseSupports3dAr(fase) : false;
    });
  }, [activeSequence, faseCatalogMap]);

  function commitPlan(nextPlan: ModuloPlanoConfig) {
    setPlan(nextPlan);
    saveModuloPlan(alunoId, nextPlan);
    setLastActiveWarning(false);
  }

  function handleToggleFase(faseId: string, nextChecked: boolean) {
    if (!plan) return;
    if (!nextChecked && activeSequence.length <= 1) {
      setLastActiveWarning(true);
      return;
    }

    const nextFases = plan.fases.map((item) =>
      item.faseId === faseId ? { ...item, ativa: nextChecked } : item
    );
    commitPlan({ ...plan, fases: nextFases });
  }

  function handleMoveFase(fromIndex: number, toIndex: number) {
    if (!plan) return;
    if (toIndex < 0 || toIndex >= plan.fases.length || fromIndex === toIndex) return;
    const nextFases = reorderFases(plan.fases, fromIndex, toIndex);
    commitPlan({ ...plan, fases: nextFases });
  }

  function handleSelectSubetapa(faseId: string, subetapa: string) {
    if (!plan) return;
    const nextFases = plan.fases.map((item) =>
      item.faseId === faseId ? { ...item, subetapa } : item
    );
    commitPlan({ ...plan, fases: nextFases });
  }

  function handleChangeModoVisual(modoVisual: ModoSensorialVisual) {
    if (!plan) return;
    if (modoVisual === 'webar' && arSupported !== true) return;
    commitPlan({ ...plan, modoVisual });
  }

  const mutedColor = isHighContrast
    ? '#D4DCE6'
    : tema === 'gradient-glow'
    ? '#CFC2E8'
    : tema === 'flat'
    ? '#6B5647'
    : tema === 'cartoon'
    ? '#464039'
    : '#525B66';

  const getSummaryBarStyle = (): React.CSSProperties => {
    if (isHighContrast) {
      return {
        backgroundColor: '#242A33',
        border: '1.5px solid #FFE838',
        color: '#FAF7F2'
      };
    }
    if (tema === 'gradient-glow') {
      return {
        backgroundColor: 'rgba(255, 255, 255, 0.08)',
        border: '1px solid rgba(207, 194, 232, 0.2)',
        color: '#FAF7F2'
      };
    }
    if (tema === 'flat') {
      return {
        backgroundColor: '#F4EDE0',
        border: '1.5px solid #E5DAC6',
        color: '#3D2B1F'
      };
    }
    if (tema === 'cartoon') {
      return {
        backgroundColor: '#F8EFE0',
        border: '1.5px solid #3E3730',
        color: '#2D2A26'
      };
    }
    return {
      backgroundColor: '#F3ECE2',
      border: '1.5px solid #D8CEBF',
      color: '#2D3138'
    };
  };

  const getSavedPillStyle = (): React.CSSProperties => {
    if (isHighContrast) {
      return {
        backgroundColor: '#FFE838',
        color: '#120624'
      };
    }
    if (tema === 'gradient-glow') {
      return {
        backgroundColor: 'rgba(71, 201, 120, 0.22)',
        color: '#C7F7D8',
        border: '1px solid rgba(71, 201, 120, 0.45)'
      };
    }
    if (tema === 'flat') {
      return {
        backgroundColor: '#DFF5E8',
        color: '#1E5C3B'
      };
    }
    if (tema === 'cartoon') {
      return {
        backgroundColor: '#DDF2D8',
        color: '#1F3B1B',
        border: '1.5px solid #2E7A26'
      };
    }
    return {
      backgroundColor: '#DDF0E4',
      color: '#1A593C'
    };
  };

  const getWarningStyle = (): React.CSSProperties => {
    if (isHighContrast) {
      return {
        backgroundColor: '#2E2614',
        border: '2px solid #FFE838',
        color: '#FFE838'
      };
    }
    if (tema === 'gradient-glow') {
      return {
        backgroundColor: 'rgba(246, 173, 73, 0.16)',
        border: '1.5px solid rgba(246, 173, 73, 0.5)',
        color: '#FDE6BD'
      };
    }
    if (tema === 'flat') {
      return {
        backgroundColor: '#FEF3D6',
        border: '1.5px solid #E2BE69',
        color: '#5C4111'
      };
    }
    if (tema === 'cartoon') {
      return {
        backgroundColor: '#FDF0CE',
        border: '1.5px solid #8A6218',
        color: '#4A330B'
      };
    }
    return {
      backgroundColor: '#FBF0D9',
      border: '1.5px solid #D9B36C',
      color: '#573F14'
    };
  };

  const getRowStyle = (
    isActive: boolean,
    isDragging: boolean,
    isDropTarget: boolean
  ): React.CSSProperties => {
    if (isHighContrast) {
      return {
        backgroundColor: isDropTarget ? '#244C3D' : isActive ? '#242A33' : '#1B2027',
        border: isDropTarget
          ? '2.5px solid #FFE838'
          : isDragging
          ? '2px dashed #FFE838'
          : `1.5px solid ${isActive ? '#FFE838' : '#657080'}`,
        color: '#FAF7F2',
        opacity: isDragging ? 0.55 : isActive ? 1 : 0.78
      };
    }
    if (tema === 'gradient-glow') {
      return {
        backgroundColor: isDropTarget
          ? 'rgba(71, 201, 120, 0.2)'
          : isActive
          ? 'rgba(255, 255, 255, 0.09)'
          : 'rgba(255, 255, 255, 0.04)',
        border: isDropTarget
          ? '2px solid #47C978'
          : isDragging
          ? '2px dashed #CFC2E8'
          : `1px solid ${isActive ? 'rgba(207, 194, 232, 0.26)' : 'rgba(207, 194, 232, 0.14)'}`,
        color: '#FAF7F2',
        opacity: isDragging ? 0.55 : isActive ? 1 : 0.72
      };
    }
    if (tema === 'flat') {
      return {
        backgroundColor: isDropTarget ? '#DFF5E8' : isActive ? '#F4EDE0' : '#EFE8DA',
        border: isDropTarget
          ? '2px solid #39A96B'
          : isDragging
          ? '2px dashed #8B735B'
          : '1.5px solid #E5DAC6',
        color: '#3D2B1F',
        opacity: isDragging ? 0.55 : isActive ? 1 : 0.72
      };
    }
    if (tema === 'cartoon') {
      return {
        backgroundColor: isDropTarget ? '#DDF2D8' : isActive ? '#F8EFE0' : '#EFE6D7',
        border: isDropTarget
          ? '2px solid #2E7A26'
          : isDragging
          ? '2px dashed #3E3730'
          : `1.5px solid ${isActive ? '#3E3730' : '#9C9082'}`,
        color: '#2D2A26',
        opacity: isDragging ? 0.55 : isActive ? 1 : 0.74
      };
    }
    return {
      backgroundColor: isDropTarget ? '#DDF0E4' : isActive ? '#FAF7F2' : '#F2ECE2',
      border: isDropTarget
        ? '2px solid #218358'
        : isDragging
        ? '2px dashed #525B66'
        : `1.5px solid ${isActive ? '#C9BEB0' : '#D9D0C3'}`,
      color: '#2D3138',
      opacity: isDragging ? 0.55 : isActive ? 1 : 0.74
    };
  };

  const getOrderBadgeStyle = (isActive: boolean): React.CSSProperties => {
    if (isHighContrast) {
      return isActive
        ? { backgroundColor: '#FFE838', color: '#120624' }
        : { backgroundColor: '#2B323D', color: '#D4DCE6', border: '1px solid #657080' };
    }
    if (tema === 'gradient-glow') {
      return isActive
        ? { backgroundColor: '#47C978', color: '#140529' }
        : { backgroundColor: 'rgba(255, 255, 255, 0.12)', color: '#CFC2E8' };
    }
    if (tema === 'flat') {
      return isActive
        ? { backgroundColor: '#39A96B', color: '#FFFDF5' }
        : { backgroundColor: '#E3D9C8', color: '#6B5647' };
    }
    if (tema === 'cartoon') {
      return isActive
        ? { backgroundColor: '#7AD46B', color: '#1F3B1B', border: '1.5px solid #2E7A26' }
        : { backgroundColor: '#E3D9C8', color: '#464039', border: '1.5px solid #8A7F72' };
    }
    return isActive
      ? { backgroundColor: '#218358', color: '#FAF7F2' }
      : { backgroundColor: '#E5DDD0', color: '#525B66' };
  };

  const getModeTagStyle = (is3d: boolean): React.CSSProperties => {
    if (isHighContrast) {
      return {
        backgroundColor: is3d ? '#244C3D' : '#2B323D',
        color: '#FAF7F2',
        border: '1px solid #FFE838'
      };
    }
    if (tema === 'gradient-glow') {
      return {
        backgroundColor: is3d ? 'rgba(128, 207, 243, 0.2)' : 'rgba(207, 194, 232, 0.14)',
        color: is3d ? '#C8EEFF' : '#E2DAF2'
      };
    }
    if (tema === 'flat') {
      return {
        backgroundColor: is3d ? '#D9EFFB' : '#E9E0D0',
        color: is3d ? '#1C5775' : '#5B483A'
      };
    }
    if (tema === 'cartoon') {
      return {
        backgroundColor: is3d ? '#D4ECFA' : '#EAE0CF',
        color: '#2D2A26',
        border: '1px solid #6E655B'
      };
    }
    return {
      backgroundColor: is3d ? '#DDEFF8' : '#EBE3D7',
      color: is3d ? '#1E5470' : '#4C535D'
    };
  };

  const getMoveButtonStyle = (disabled: boolean): React.CSSProperties => {
    if (isHighContrast) {
      return {
        backgroundColor: '#1B2027',
        color: disabled ? '#657080' : '#FFE838',
        border: `1.5px solid ${disabled ? '#454E5C' : '#FFE838'}`
      };
    }
    if (tema === 'gradient-glow') {
      return {
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
        color: '#FAF7F2',
        border: '1px solid rgba(207, 194, 232, 0.26)'
      };
    }
    if (tema === 'flat') {
      return {
        backgroundColor: '#FFFDF5',
        color: '#3D2B1F',
        border: '1.5px solid #D6CCB8'
      };
    }
    if (tema === 'cartoon') {
      return {
        backgroundColor: '#FFFDF8',
        color: '#2D2A26',
        border: '1.5px solid #3E3730'
      };
    }
    return {
      backgroundColor: '#F3ECE2',
      color: '#2D3138',
      border: '1.5px solid #C9BEB0'
    };
  };

  const getSubetapaPillStyle = (selected: boolean): React.CSSProperties => {
    if (isHighContrast) {
      return selected
        ? { backgroundColor: '#FFE838', color: '#120624', border: '1.5px solid #FAF7F2' }
        : { backgroundColor: '#1B2027', color: '#FAF7F2', border: '1.5px solid #7E8B9E' };
    }
    if (tema === 'gradient-glow') {
      return selected
        ? { backgroundColor: '#47C978', color: '#140529', border: '1.5px solid #47C978' }
        : {
            backgroundColor: 'rgba(255, 255, 255, 0.08)',
            color: '#FAF7F2',
            border: '1px solid rgba(207, 194, 232, 0.26)'
          };
    }
    if (tema === 'flat') {
      return selected
        ? { backgroundColor: '#39A96B', color: '#FFFDF5', border: '1.5px solid #2D8A57' }
        : { backgroundColor: '#FFFDF5', color: '#3D2B1F', border: '1.5px solid #D6CCB8' };
    }
    if (tema === 'cartoon') {
      return selected
        ? { backgroundColor: '#7AD46B', color: '#1F3B1B', border: '1.5px solid #2E7A26' }
        : { backgroundColor: '#FFFDF8', color: '#2D2A26', border: '1.5px solid #3E3730' };
    }
    return selected
      ? { backgroundColor: '#218358', color: '#FAF7F2', border: '1.5px solid #1A6A46' }
      : { backgroundColor: '#F3ECE2', color: '#2D3138', border: '1.5px solid #C9BEB0' };
  };

  const getRadioCardStyle = (selected: boolean, disabled: boolean): React.CSSProperties => {
    if (isHighContrast) {
      return {
        backgroundColor: selected ? '#244C3D' : '#242A33',
        border: `2px solid ${selected ? '#FFE838' : '#7E8B9E'}`,
        color: '#FAF7F2',
        opacity: disabled ? 0.55 : 1
      };
    }
    if (tema === 'gradient-glow') {
      return {
        backgroundColor: selected ? 'rgba(71, 201, 120, 0.2)' : 'rgba(255, 255, 255, 0.07)',
        border: `2px solid ${selected ? '#47C978' : 'rgba(207, 194, 232, 0.22)'}`,
        color: '#FAF7F2',
        opacity: disabled ? 0.55 : 1
      };
    }
    if (tema === 'flat') {
      return {
        backgroundColor: selected ? '#DFF5E8' : '#F4EDE0',
        border: `2px solid ${selected ? '#39A96B' : '#E5DAC6'}`,
        color: '#3D2B1F',
        opacity: disabled ? 0.58 : 1
      };
    }
    if (tema === 'cartoon') {
      return {
        backgroundColor: selected ? '#DDF2D8' : '#F8EFE0',
        border: `2px solid ${selected ? '#2E7A26' : '#3E3730'}`,
        color: '#2D2A26',
        opacity: disabled ? 0.58 : 1
      };
    }
    return {
      backgroundColor: selected ? '#DDF0E4' : '#FAF7F2',
      border: `2px solid ${selected ? '#218358' : '#C9BEB0'}`,
      color: '#2D3138',
      opacity: disabled ? 0.58 : 1
    };
  };

  const radioAccentColor = isHighContrast
    ? '#FFE838'
    : tema === 'gradient-glow'
    ? '#47C978'
    : tema === 'flat'
    ? '#39A96B'
    : tema === 'cartoon'
    ? '#2E7A26'
    : '#218358';

  const isArUnavailable = arSupported === false;
  const isArDisabled = arSupported !== true;

  return (
    <ThemedModal
      open={open && modulo !== null}
      onClose={onClose}
      title={modulo ? `Configurar fases · ${modulo.titulo}` : 'Configurar fases'}
      subtitle={modulo?.subtitulo}
      maxWidth="2xl"
    >
      {modulo && plan && (
        <div className="space-y-5">
          <div
            style={getSummaryBarStyle()}
            className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-2xl"
          >
            <div className="text-sm font-extrabold">
              {activeSequence.length} de {plan.fases.length}{' '}
              {plan.fases.length === 1 ? 'fase ativa' : 'fases ativas'} na sequência
            </div>
            <span
              style={getSavedPillStyle()}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold"
            >
              <CheckIcon className="w-3.5 h-3.5" />
              <span>Salvo automaticamente</span>
            </span>
          </div>

          {lastActiveWarning && (
            <div
              role="status"
              aria-live="polite"
              style={getWarningStyle()}
              className="px-4 py-3 rounded-2xl text-sm font-bold"
            >
              Pelo menos 1 fase precisa ficar ativa na sequência.
            </div>
          )}

          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-base font-extrabold m-0">Ordem e fases ativas</h3>
              {plan.fases.length > 1 && (
                <p className="text-xs font-semibold m-0" style={{ color: mutedColor }}>
                  Arraste pelo ícone ⠿ ou use os botões ↑ e ↓ para reordenar.
                </p>
              )}
            </div>

            <ol className="list-none p-0 m-0 space-y-2.5">
              {plan.fases.map((item, index) => {
                const fase = faseCatalogMap.get(item.faseId);
                if (!fase) return null;

                const is3d = faseSupports3dAr(fase);
                const activeOrder = activeOrderByFaseId.get(item.faseId);
                const isDragging = dragIndex === index;
                const isDropTarget =
                  dragOverIndex === index && dragIndex !== null && dragIndex !== index;
                const canReorder = plan.fases.length > 1;
                const labelId = `${baseId}-fase-${item.faseId}`;

                return (
                  <li
                    key={item.faseId}
                    draggable={canReorder}
                    onDragStart={(event) => {
                      if (!canReorder) return;
                      setDragIndex(index);
                      event.dataTransfer.effectAllowed = 'move';
                      event.dataTransfer.setData('text/plain', String(index));
                    }}
                    onDragOver={(event) => {
                      if (!canReorder) return;
                      event.preventDefault();
                      event.dataTransfer.dropEffect = 'move';
                      if (dragOverIndex !== index) {
                        setDragOverIndex(index);
                      }
                    }}
                    onDragLeave={(event) => {
                      if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
                        if (dragOverIndex === index) {
                          setDragOverIndex(null);
                        }
                      }
                    }}
                    onDrop={(event) => {
                      if (!canReorder) return;
                      event.preventDefault();
                      const rawFrom = event.dataTransfer.getData('text/plain');
                      const parsedFrom = rawFrom !== '' ? Number(rawFrom) : Number.NaN;
                      const fromIndex =
                        dragIndex !== null
                          ? dragIndex
                          : Number.isInteger(parsedFrom)
                          ? parsedFrom
                          : -1;
                      if (fromIndex >= 0 && fromIndex !== index) {
                        handleMoveFase(fromIndex, index);
                      }
                      setDragIndex(null);
                      setDragOverIndex(null);
                    }}
                    onDragEnd={() => {
                      setDragIndex(null);
                      setDragOverIndex(null);
                    }}
                    style={getRowStyle(item.ativa, isDragging, isDropTarget)}
                    className="rounded-2xl p-3.5 sm:p-4 transition-colors duration-150"
                  >
                    <div className="flex flex-wrap sm:flex-nowrap items-start sm:items-center gap-3">
                      <div className="flex items-center gap-1.5 shrink-0">
                        {canReorder && (
                          <span
                            aria-hidden="true"
                            title="Arrastar para reordenar"
                            className="inline-flex items-center justify-center w-7 h-8 text-lg leading-none select-none cursor-grab active:cursor-grabbing"
                            style={{ color: mutedColor }}
                          >
                            ⠿
                          </span>
                        )}

                        {canReorder && (
                          <div className="flex flex-col gap-1">
                            <button
                              type="button"
                              disabled={index === 0}
                              aria-label={`Mover ${fase.titulo} para cima`}
                              onClick={() => handleMoveFase(index, index - 1)}
                              style={getMoveButtonStyle(index === 0)}
                              className="w-7 h-7 rounded-lg text-xs font-extrabold flex items-center justify-center cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                            >
                              ↑
                            </button>
                            <button
                              type="button"
                              disabled={index === plan.fases.length - 1}
                              aria-label={`Mover ${fase.titulo} para baixo`}
                              onClick={() => handleMoveFase(index, index + 1)}
                              style={getMoveButtonStyle(index === plan.fases.length - 1)}
                              className="w-7 h-7 rounded-lg text-xs font-extrabold flex items-center justify-center cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                            >
                              ↓
                            </button>
                          </div>
                        )}
                      </div>

                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            style={getOrderBadgeStyle(item.ativa)}
                            className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-extrabold shrink-0"
                          >
                            {item.ativa && activeOrder !== undefined
                              ? `${activeOrder}º`
                              : 'Desativada'}
                          </span>
                          <span id={labelId} className="font-extrabold text-[0.98rem]">
                            {fase.titulo}
                          </span>
                          <span
                            style={getModeTagStyle(is3d)}
                            className="inline-flex items-center px-2 py-0.5 rounded-full text-[0.72rem] font-extrabold shrink-0"
                          >
                            {is3d ? '3D / AR' : '2D'}
                          </span>
                        </div>

                        <p className="text-sm m-0" style={{ color: mutedColor }}>
                          {fase.descricao}
                        </p>
                      </div>

                      <div className="shrink-0 self-center">
                        <SwitchToggle
                          checked={item.ativa}
                          ariaLabelledBy={labelId}
                          onChange={(nextChecked) => handleToggleFase(item.faseId, nextChecked)}
                        />
                      </div>
                    </div>

                    {item.ativa && fase.subetapas && fase.subetapas.length > 1 && (
                      <div className="mt-3 pt-3 border-t border-current/10 flex flex-wrap items-center gap-2">
                        <span
                          className="text-xs font-extrabold mr-1"
                          style={{ color: mutedColor }}
                        >
                          Subetapa padrão:
                        </span>
                        {fase.subetapas.map((subetapa) => {
                          const isSelected = item.subetapa === subetapa;
                          return (
                            <button
                              key={subetapa}
                              type="button"
                              aria-pressed={isSelected}
                              onClick={() => handleSelectSubetapa(item.faseId, subetapa)}
                              style={getSubetapaPillStyle(isSelected)}
                              className="px-3 py-1.5 rounded-full text-xs font-extrabold cursor-pointer transition-colors duration-150"
                            >
                              {subetapa}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </li>
                );
              })}
            </ol>
          </div>

          {hasActive3dPhase && (
            <fieldset className="border-0 p-0 m-0 space-y-2.5">
              <legend className="text-base font-extrabold p-0 m-0">
                Modo visual das atividades 3D
              </legend>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label
                  style={getRadioCardStyle(plan.modoVisual === 'mesa-3d', false)}
                  className="flex items-start gap-3 p-4 rounded-2xl cursor-pointer transition-colors duration-150"
                >
                  <input
                    type="radio"
                    name={radioGroupName}
                    value="mesa-3d"
                    checked={plan.modoVisual === 'mesa-3d'}
                    onChange={() => handleChangeModoVisual('mesa-3d')}
                    style={{ accentColor: radioAccentColor }}
                    className="mt-1 w-4 h-4 shrink-0 cursor-pointer"
                  />
                  <div className="space-y-0.5 min-w-0">
                    <div className="font-extrabold text-[0.95rem]">Mesa 3D</div>
                    <p className="text-sm m-0" style={{ color: mutedColor }}>
                      Cena 3D calma sobre mesa virtual (funciona em qualquer dispositivo).
                    </p>
                  </div>
                </label>

                <label
                  style={getRadioCardStyle(plan.modoVisual === 'webar', isArDisabled)}
                  className={`flex items-start gap-3 p-4 rounded-2xl transition-colors duration-150 ${
                    isArDisabled ? 'cursor-not-allowed' : 'cursor-pointer'
                  }`}
                >
                  <input
                    type="radio"
                    name={radioGroupName}
                    value="webar"
                    checked={plan.modoVisual === 'webar'}
                    disabled={isArDisabled}
                    onChange={() => handleChangeModoVisual('webar')}
                    style={{ accentColor: radioAccentColor }}
                    className="mt-1 w-4 h-4 shrink-0 cursor-pointer disabled:cursor-not-allowed"
                  />
                  <div className="space-y-1 min-w-0">
                    <div className="font-extrabold text-[0.95rem]">WebAR</div>
                    <p className="text-sm m-0" style={{ color: mutedColor }}>
                      Projeção na mesa física usando a câmera local.
                    </p>
                    {isArUnavailable && (
                      <p className="text-xs font-extrabold m-0" style={{ color: mutedColor }}>
                        WebAR indisponível neste dispositivo
                      </p>
                    )}
                  </div>
                </label>
              </div>
            </fieldset>
          )}

          <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
            {onTestSequence && (
              <>
                {isHighContrast ? (
                  <button
                    type="button"
                    onClick={() => {
                      onTestSequence(modulo, plan);
                      onClose();
                    }}
                    className="px-4 py-2.5 rounded-xl font-extrabold text-sm cursor-pointer"
                    style={{
                      backgroundColor: '#242A33',
                      color: '#FFE838',
                      border: '2px solid #FFE838'
                    }}
                  >
                    Testar sequência agora →
                  </button>
                ) : tema === 'cartoon' ? (
                  <CartoonCrayonButton
                    seed={941}
                    variant="blue"
                    onClick={() => {
                      onTestSequence(modulo, plan);
                      onClose();
                    }}
                  >
                    Testar sequência agora →
                  </CartoonCrayonButton>
                ) : tema === 'flat' ? (
                  <button
                    type="button"
                    onClick={() => {
                      onTestSequence(modulo, plan);
                      onClose();
                    }}
                    className="btn-toy btn-sand"
                  >
                    Testar sequência agora →
                  </button>
                ) : tema === 'gradient-glow' ? (
                  <button
                    type="button"
                    onClick={() => {
                      onTestSequence(modulo, plan);
                      onClose();
                    }}
                    className="glow-top-btn"
                  >
                    Testar sequência agora →
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      onTestSequence(modulo, plan);
                      onClose();
                    }}
                    className="btn-pill bg-cream text-ink border-soft-border"
                  >
                    Testar sequência agora →
                  </button>
                )}
              </>
            )}

            {isHighContrast ? (
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 rounded-xl font-extrabold text-sm cursor-pointer"
                style={{
                  backgroundColor: '#FFE838',
                  color: '#120624',
                  border: '2px solid #FAF7F2'
                }}
              >
                Salvar e fechar
              </button>
            ) : tema === 'cartoon' ? (
              <CartoonCrayonButton seed={942} variant="green" onClick={onClose}>
                Salvar e fechar
              </CartoonCrayonButton>
            ) : tema === 'flat' ? (
              <button type="button" onClick={onClose} className="btn-toy btn-mint">
                Salvar e fechar
              </button>
            ) : tema === 'gradient-glow' ? (
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 rounded-2xl font-extrabold text-sm cursor-pointer"
                style={{
                  backgroundColor: '#47C978',
                  color: '#140529',
                  border: 'none'
                }}
              >
                Salvar e fechar
              </button>
            ) : (
              <button
                type="button"
                onClick={onClose}
                className="btn-pill bg-mint-active text-ink border-mint-active-b"
              >
                Salvar e fechar
              </button>
            )}
          </div>
        </div>
      )}
    </ThemedModal>
  );
}
