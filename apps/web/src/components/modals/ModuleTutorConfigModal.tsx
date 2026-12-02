import { useEffect, useId, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  DragDropContext,
  Draggable,
  Droppable,
  type DropResult
} from '@hello-pangea/dnd';
import type {
  ModoSensorialVisual,
  ModuloCatalogo,
  ModuloPlanoConfig,
  RitmoAtividade,
  TemaVisual
} from '@inclusivamente/shared';
import { useSensory } from '../../context/SensoryContext';
import {
  getActiveFasesSequence,
  hasSavedModuloPlan,
  loadModuloPlan,
  reorderFases,
  saveModuloPlanRemote
} from '../../lib/modulePlan';
import {
  checkWebArSupport,
  getCachedWebArSupport,
  isAndroidDevice,
  isIosDevice
} from '../../lib/xrSupport';
import { playUiSound } from '../../lib/uiSounds';
import { CartoonCrayonButton } from '../cartoon/CartoonCanvas';
import { CheckIcon } from '../hud/AppIcons';
import { SwitchToggle } from '../hud/SwitchToggle';
import { createModuleTutorConfigStyles } from './moduleTutorConfigStyles';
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

function faseSupports3dAr(fase: FaseCatalogo): boolean {
  const candidate = fase as FaseCatalogo & { suporta3d?: boolean; suportaAr?: boolean };
  if (typeof candidate.suporta3d === 'boolean' || typeof candidate.suportaAr === 'boolean') {
    return Boolean(candidate.suporta3d || candidate.suportaAr);
  }
  return PHASES_WITH_3D_AR.has(fase.id);
}

interface FooterActionButtonProps {
  tema: TemaVisual;
  isHighContrast: boolean;
  variant: 'primary' | 'secondary';
  seed: number;
  label: string;
  onClick: () => void;
}

function FooterActionButton({
  tema,
  isHighContrast,
  variant,
  seed,
  label,
  onClick
}: FooterActionButtonProps) {
  if (isHighContrast) {
    return (
      <button
        type="button"
        onClick={onClick}
        className="px-5 py-2.5 rounded-xl font-extrabold text-sm cursor-pointer"
        style={
          variant === 'primary'
            ? {
                backgroundColor: '#FFE838',
                color: '#120624',
                border: '2px solid #FAF7F2'
              }
            : {
                backgroundColor: '#242A33',
                color: '#FFE838',
                border: '2px solid #FFE838'
              }
        }
      >
        {label}
      </button>
    );
  }

  if (tema === 'cartoon') {
    return (
      <CartoonCrayonButton
        seed={seed}
        variant={variant === 'primary' ? 'green' : 'blue'}
        onClick={onClick}
      >
        {label}
      </CartoonCrayonButton>
    );
  }

  if (tema === 'flat') {
    return (
      <button
        type="button"
        onClick={onClick}
        className={variant === 'primary' ? 'btn-toy btn-mint' : 'btn-toy btn-sand'}
      >
        {label}
      </button>
    );
  }

  if (tema === 'gradient-glow') {
    if (variant === 'primary') {
      return (
        <button
          type="button"
          onClick={onClick}
          className="px-5 py-2.5 rounded-2xl font-extrabold text-sm cursor-pointer"
          style={{
            backgroundColor: '#47C978',
            color: '#140529',
            border: 'none'
          }}
        >
          {label}
        </button>
      );
    }
    return (
      <button type="button" onClick={onClick} className="glow-top-btn">
        {label}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      className={
        variant === 'primary'
          ? 'btn-pill bg-mint-active text-ink border-mint-active-b'
          : 'btn-pill bg-cream text-ink border-soft-border'
      }
    >
      {label}
    </button>
  );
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

  const styles = useMemo(
    () => createModuleTutorConfigStyles(tema, isHighContrast),
    [tema, isHighContrast]
  );

  const isIos = useMemo(() => isIosDevice(), []);
  const [plan, setPlan] = useState<ModuloPlanoConfig | null>(null);
  const [arSupported, setArSupported] = useState<boolean | null>(() => getCachedWebArSupport());
  const [lastActiveWarning, setLastActiveWarning] = useState(false);

  useEffect(() => {
    if (!open || !modulo) {
      setPlan(null);
      setLastActiveWarning(false);
      return;
    }

    setPlan(loadModuloPlan(alunoId, modulo));
    setLastActiveWarning(false);
  }, [open, alunoId, modulo]);

  useEffect(() => {
    if (!open) return;

    let cancelled = false;
    void checkWebArSupport().then((supported) => {
      if (!cancelled) {
        setArSupported(supported);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [open]);

  useEffect(() => {
    if (!open || !modulo || !plan || plan.moduloId !== modulo.id) return;
    if ((isIos || arSupported === false) && plan.modoVisual === 'webar') {
      const fallbackPlan: ModuloPlanoConfig = {
        ...plan,
        modoVisual: 'mesa-3d'
      };
      setPlan(fallbackPlan);
      void saveModuloPlanRemote(alunoId, modulo, fallbackPlan);
      return;
    }
    if (
      !isIos &&
      isAndroidDevice() &&
      arSupported === true &&
      plan.modoVisual === 'mesa-3d' &&
      !hasSavedModuloPlan(alunoId, modulo.id)
    ) {
      setPlan({ ...plan, modoVisual: 'webar' });
    }
  }, [open, modulo, plan, arSupported, alunoId, isIos]);

  const activePlan = modulo && plan && plan.moduloId === modulo.id ? plan : null;

  const faseCatalogMap = useMemo(() => {
    const map = new Map<string, FaseCatalogo>();
    if (!modulo) return map;
    for (const fase of modulo.fases) {
      map.set(fase.id, fase);
    }
    return map;
  }, [modulo]);

  const activeSequence = useMemo(() => {
    if (!activePlan) return [];
    return getActiveFasesSequence(activePlan);
  }, [activePlan]);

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
    if (modulo) {
      void saveModuloPlanRemote(alunoId, modulo, nextPlan);
    }
    setLastActiveWarning(false);
  }

  function handleToggleFase(faseId: string, nextChecked: boolean) {
    if (!activePlan) return;
    if (!nextChecked && activeSequence.length <= 1) {
      setLastActiveWarning(true);
      return;
    }

    const nextFases = activePlan.fases.map((item) =>
      item.faseId === faseId ? { ...item, ativa: nextChecked } : item
    );
    commitPlan({ ...activePlan, fases: nextFases });
  }

  function handleMoveFase(fromIndex: number, toIndex: number) {
    if (!activePlan) return;
    if (toIndex < 0 || toIndex >= activePlan.fases.length || fromIndex === toIndex) return;
    const nextFases = reorderFases(activePlan.fases, fromIndex, toIndex);
    playUiSound('swap');
    commitPlan({ ...activePlan, fases: nextFases });
  }

  function handleDragEnd(result: DropResult) {
    if (!result.destination) return;
    if (result.source.index === result.destination.index) return;
    handleMoveFase(result.source.index, result.destination.index);
  }

  function handleSelectSubetapa(faseId: string, subetapa: string) {
    if (!activePlan) return;
    const nextFases = activePlan.fases.map((item) =>
      item.faseId === faseId ? { ...item, subetapa } : item
    );
    commitPlan({ ...activePlan, fases: nextFases });
  }

  function handleSelectComCor(faseId: string, comCor: boolean) {
    if (!activePlan) return;
    const nextFases = activePlan.fases.map((item) =>
      item.faseId === faseId ? { ...item, comCor } : item
    );
    commitPlan({ ...activePlan, fases: nextFases });
  }

  function handleChangeModoVisual(modoVisual: ModoSensorialVisual) {
    if (!activePlan) return;
    if (modoVisual === 'webar' && arSupported !== true) return;
    commitPlan({ ...activePlan, modoVisual });
  }

  function handleChangeRitmo(ritmo: RitmoAtividade) {
    if (!activePlan) return;
    commitPlan({ ...activePlan, ritmo });
  }

  function handleTestSequence() {
    if (!modulo || !activePlan || !onTestSequence) return;
    onTestSequence(modulo, activePlan);
    onClose();
  }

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
      {modulo && activePlan && (
        <div className="space-y-5">
          <div
            style={styles.summaryBar}
            className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-2xl"
          >
            <div className="text-sm font-extrabold">
              {activeSequence.length} de {activePlan.fases.length}{' '}
              {activePlan.fases.length === 1 ? 'fase ativa' : 'fases ativas'} na sequência
            </div>
            <span
              style={styles.savedPill}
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
              style={styles.warningBanner}
              className="px-4 py-3 rounded-2xl text-sm font-bold"
            >
              Pelo menos 1 fase precisa ficar ativa na sequência.
            </div>
          )}

          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-base font-extrabold m-0">Ordem e fases ativas</h3>
              {activePlan.fases.length > 1 && (
                <p className="text-xs font-semibold m-0" style={{ color: styles.mutedColor }}>
                  Arraste pelo ícone ⠿ ou use os botões ↑ e ↓ para reordenar.
                </p>
              )}
            </div>

            <DragDropContext onDragEnd={handleDragEnd}>
              <Droppable droppableId={`fases-${modulo.id}`}>
                {(droppableProvided) => (
                  <ol
                    ref={droppableProvided.innerRef}
                    {...droppableProvided.droppableProps}
                    className="list-none p-0 m-0 -mb-2.5"
                  >
                    {activePlan.fases.map((item, index) => {
                      const fase = faseCatalogMap.get(item.faseId);
                      if (!fase) return null;

                      const is3d = faseSupports3dAr(fase);
                      const activeOrder = activeOrderByFaseId.get(item.faseId);
                      const canReorder = activePlan.fases.length > 1;
                      const labelId = `${baseId}-fase-${item.faseId}`;

                      return (
                        <Draggable
                          key={item.faseId}
                          draggableId={item.faseId}
                          index={index}
                          isDragDisabled={!canReorder}
                        >
                          {(draggableProvided, draggableSnapshot) => {
                            const rowElement = (
                              <li
                                ref={draggableProvided.innerRef}
                                {...draggableProvided.draggableProps}
                                style={{
                                  ...styles.getRowStyle(
                                    item.ativa,
                                    draggableSnapshot.isDragging,
                                    false
                                  ),
                                  ...draggableProvided.draggableProps.style,
                                  ...(draggableSnapshot.isDragging
                                    ? { zIndex: 60, listStyle: 'none' }
                                    : {})
                                }}
                                className="rounded-2xl p-3.5 sm:p-4 mb-2.5"
                              >
                              <div className="flex flex-wrap sm:flex-nowrap items-start sm:items-center gap-3">
                                <div className="flex items-center gap-1.5 shrink-0">
                                  {canReorder && (
                                    <span
                                      {...draggableProvided.dragHandleProps}
                                      aria-label={`Arrastar ${fase.titulo} para reordenar`}
                                      title="Arrastar para reordenar"
                                      className="inline-flex items-center justify-center w-8 h-10 text-xl leading-none select-none touch-none cursor-grab active:cursor-grabbing rounded-lg"
                                      style={{ color: styles.mutedColor }}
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
                                        style={styles.getMoveButtonStyle(index === 0)}
                                        className="w-9 h-9 rounded-lg text-sm font-extrabold flex items-center justify-center cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                                      >
                                        ↑
                                      </button>
                                      <button
                                        type="button"
                                        disabled={index === activePlan.fases.length - 1}
                                        aria-label={`Mover ${fase.titulo} para baixo`}
                                        onClick={() => handleMoveFase(index, index + 1)}
                                        style={styles.getMoveButtonStyle(
                                          index === activePlan.fases.length - 1
                                        )}
                                        className="w-9 h-9 rounded-lg text-sm font-extrabold flex items-center justify-center cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                                      >
                                        ↓
                                      </button>
                                    </div>
                                  )}
                                </div>

                                <div className="min-w-0 flex-1 space-y-1">
                                  <div className="flex flex-wrap items-center gap-2">
                                    <span
                                      style={styles.getOrderBadgeStyle(item.ativa)}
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
                                      style={styles.getModeTagStyle(is3d)}
                                      className="inline-flex items-center px-2 py-0.5 rounded-full text-[0.72rem] font-extrabold shrink-0"
                                    >
                                      {is3d ? (isIos ? '3D' : '3D / AR') : '2D'}
                                    </span>
                                    <span
                                      style={styles.getModeTagStyle(false)}
                                      className="inline-flex items-center px-2 py-0.5 rounded-full text-[0.72rem] font-extrabold shrink-0"
                                    >
                                      {`${fase.exercicios ?? 3} ${(fase.exercicios ?? 3) === 1 ? 'exercício' : 'exercícios'}`}
                                    </span>
                                  </div>

                                  <p className="text-sm m-0" style={{ color: styles.mutedColor }}>
                                    {fase.descricao}
                                  </p>
                                </div>

                                <div className="shrink-0 self-center">
                                  <SwitchToggle
                                    checked={item.ativa}
                                    ariaLabelledBy={labelId}
                                    onChange={(nextChecked) =>
                                      handleToggleFase(item.faseId, nextChecked)
                                    }
                                  />
                                </div>
                              </div>

                              {item.ativa && fase.subetapas && fase.subetapas.length > 1 && (
                                <div className="mt-3 pt-3 border-t border-current/10 flex flex-wrap items-center gap-2">
                                  <span
                                    className="text-xs font-extrabold mr-1"
                                    style={{ color: styles.mutedColor }}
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
                                        style={styles.getSubetapaPillStyle(isSelected)}
                                        className="px-3 py-1.5 rounded-full text-xs font-extrabold cursor-pointer transition-colors duration-150"
                                      >
                                        {subetapa}
                                      </button>
                                    );
                                  })}
                                </div>
                              )}

                              {item.ativa && item.faseId.startsWith('seriacao-') && (
                                <div className="mt-2.5 pt-2.5 border-t border-current/10 flex flex-wrap items-center gap-2">
                                  <span
                                    className="text-xs font-extrabold mr-1"
                                    style={{ color: styles.mutedColor }}
                                  >
                                    Cores dos cilindros:
                                  </span>
                                  {[
                                    { value: true, label: 'Com cor' },
                                    { value: false, label: 'Sem cor' }
                                  ].map((opt) => {
                                    const isSelected = (item.comCor ?? true) === opt.value;
                                    return (
                                      <button
                                        key={opt.label}
                                        type="button"
                                        aria-pressed={isSelected}
                                        onClick={() => handleSelectComCor(item.faseId, opt.value)}
                                        style={styles.getSubetapaPillStyle(isSelected)}
                                        className="px-3 py-1.5 rounded-full text-xs font-extrabold cursor-pointer transition-colors duration-150"
                                      >
                                        {opt.label}
                                      </button>
                                    );
                                  })}
                                </div>
                              )}
                              </li>
                            );

                            if (draggableSnapshot.isDragging && typeof document !== 'undefined') {
                              return createPortal(rowElement, document.body);
                            }

                            return rowElement;
                          }}
                        </Draggable>
                      );
                    })}
                    {droppableProvided.placeholder}
                  </ol>
                )}
              </Droppable>
            </DragDropContext>
          </div>

          <div
            style={styles.summaryBar}
            className="p-4 rounded-2xl space-y-2.5"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-0.5">
                <div className="text-sm font-extrabold">Ritmo da atividade</div>
                <p className="text-xs font-semibold m-0" style={{ color: styles.mutedColor }}>
                  Lento usa voz mais pausada e mais tempo nas instruções
                </p>
              </div>
              <div className="inline-flex items-center gap-2" role="group" aria-label="Ritmo da atividade">
                {(
                  [
                    { value: 'padrao', label: 'Padrão' },
                    { value: 'lento', label: 'Lento' }
                  ] as const
                ).map((option) => {
                  const isSelected = (activePlan.ritmo ?? 'padrao') === option.value;
                  return (
                    <button
                      key={option.value}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => handleChangeRitmo(option.value)}
                      style={styles.getSubetapaPillStyle(isSelected)}
                      className="px-3.5 py-1.5 rounded-full text-xs font-extrabold cursor-pointer transition-colors duration-150"
                    >
                      {option.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {hasActive3dPhase && !isIos && (
            <fieldset className="border-0 p-0 m-0 space-y-2.5">
              <legend className="text-base font-extrabold p-0 m-0">
                Modo visual das atividades 3D
              </legend>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label
                  style={styles.getRadioCardStyle(activePlan.modoVisual === 'mesa-3d', false)}
                  className="flex items-start gap-3 p-4 rounded-2xl cursor-pointer transition-colors duration-150"
                >
                  <input
                    type="radio"
                    name={radioGroupName}
                    value="mesa-3d"
                    checked={activePlan.modoVisual === 'mesa-3d'}
                    onChange={() => handleChangeModoVisual('mesa-3d')}
                    style={{ accentColor: styles.radioAccentColor }}
                    className="mt-1 w-4 h-4 shrink-0 cursor-pointer"
                  />
                  <div className="space-y-0.5 min-w-0">
                    <div className="font-extrabold text-[0.95rem]">Mesa 3D</div>
                    <p className="text-sm m-0" style={{ color: styles.mutedColor }}>
                      Cena 3D calma sobre mesa virtual (funciona em qualquer dispositivo).
                    </p>
                  </div>
                </label>

                <label
                  style={styles.getRadioCardStyle(activePlan.modoVisual === 'webar', isArDisabled)}
                  className={`flex items-start gap-3 p-4 rounded-2xl transition-colors duration-150 ${
                    isArDisabled ? 'cursor-not-allowed' : 'cursor-pointer'
                  }`}
                >
                  <input
                    type="radio"
                    name={radioGroupName}
                    value="webar"
                    checked={activePlan.modoVisual === 'webar'}
                    disabled={isArDisabled}
                    onChange={() => handleChangeModoVisual('webar')}
                    style={{ accentColor: styles.radioAccentColor }}
                    className="mt-1 w-4 h-4 shrink-0 cursor-pointer disabled:cursor-not-allowed"
                  />
                  <div className="space-y-1 min-w-0">
                    <div className="font-extrabold text-[0.95rem]">WebAR</div>
                    <p className="text-sm m-0" style={{ color: styles.mutedColor }}>
                      Projeção na mesa física usando a câmera local.
                    </p>
                    {isArUnavailable && (
                      <p className="text-xs font-extrabold m-0" style={{ color: styles.mutedColor }}>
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
              <FooterActionButton
                tema={tema}
                isHighContrast={isHighContrast}
                variant="secondary"
                seed={941}
                label="Testar sequência agora →"
                onClick={handleTestSequence}
              />
            )}
            <FooterActionButton
              tema={tema}
              isHighContrast={isHighContrast}
              variant="primary"
              seed={942}
              label="Salvar e fechar"
              onClick={onClose}
            />
          </div>
        </div>
      )}
    </ThemedModal>
  );
}
