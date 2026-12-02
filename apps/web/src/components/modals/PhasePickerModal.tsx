import type {
  FasePlanoItem,
  ModoSensorialVisual,
  ModuloCatalogo
} from '@inclusivamente/shared';
import { useSensory } from '../../context/SensoryContext';
import { faseSupports3dAr } from '../../lib/modulePlan';
import { readLocalProgressCache } from '../../lib/progressSync';
import { CheckIcon, ForwardIcon } from '../hud/AppIcons';
import { ThemedModal } from './ThemedModal';

interface PhasePickerModalProps {
  open: boolean;
  onClose: () => void;
  alunoId: string;
  modulo: ModuloCatalogo | null;
  fasesQueue: FasePlanoItem[];
  modoVisual: ModoSensorialVisual;
  onSelectFase: (faseIndex: number) => void;
}

export function PhasePickerModal({
  open,
  onClose,
  alunoId,
  modulo,
  fasesQueue,
  modoVisual,
  onSelectFase
}: PhasePickerModalProps) {
  const { prefs } = useSensory();
  const tema = prefs.temaVisual;
  const isHighContrast = prefs.highContrast;

  if (!modulo) return null;

  const progress = readLocalProgressCache(alunoId);
  const firstIncompleteIndex = fasesQueue.findIndex(
    (item) => !progress[`${modulo.id}:${item.faseId}`]?.concluido
  );
  const nextIndex = firstIncompleteIndex >= 0 ? firstIncompleteIndex : 0;

  function getItemStyles(isNext: boolean, isDone: boolean) {
    if (isHighContrast) {
      return {
        backgroundColor: isNext ? '#2B3340' : '#222832',
        border: isNext ? '2.5px solid #FFE838' : '2px solid #FAF7F2',
        color: '#FAF7F2'
      };
    }
    if (tema === 'gradient-glow') {
      return {
        backgroundColor: isNext ? 'rgba(247, 185, 40, 0.16)' : 'rgba(255, 255, 255, 0.07)',
        border: isNext ? '2px solid #F7B928' : '1.5px solid rgba(207, 194, 232, 0.28)',
        color: '#FAF7F2'
      };
    }
    if (tema === 'cartoon') {
      return {
        backgroundColor: isNext ? '#FBF3DF' : isDone ? '#EEF7EE' : '#F8EFE0',
        border: isNext ? '2.5px solid #2E6F9E' : '2px solid #3E3730',
        color: '#2D2A26'
      };
    }
    if (tema === 'flat') {
      return {
        backgroundColor: isNext ? '#FFF4D6' : isDone ? '#EBF8EF' : '#F8F2E4',
        border: isNext ? '2.5px solid #E5A926' : '2px solid #E5DAC2',
        color: '#3D2B1F'
      };
    }
    return {
      backgroundColor: isNext ? '#FBF3DF' : isDone ? '#EAF5EC' : '#F7F3EA',
      border: isNext ? '2px solid #D9B45A' : '1.5px solid #DDD4C3',
      color: '#262A30'
    };
  }

  const mutedTextColor = isHighContrast
    ? '#D4DCE6'
    : tema === 'gradient-glow'
      ? '#CFC2E8'
      : tema === 'flat'
        ? '#6B5647'
        : tema === 'cartoon'
          ? '#464039'
          : '#5C6470';

  return (
    <ThemedModal
      open={open}
      onClose={onClose}
      title={modulo.titulo}
      subtitle="Escolha uma fase para praticar ou repetir"
      maxWidth="xl"
    >
      <div className="space-y-2.5">
        {fasesQueue.map((item, idx) => {
          const fase = modulo.fases.find((f) => f.id === item.faseId);
          if (!fase) return null;

          const isDone = Boolean(progress[`${modulo.id}:${item.faseId}`]?.concluido);
          const isNext = idx === nextIndex;
          const supportsAr = faseSupports3dAr(fase);

          return (
            <button
              key={`${item.faseId}-${idx}`}
              type="button"
              onClick={() => onSelectFase(idx)}
              style={getItemStyles(isNext, isDone)}
              className="w-full text-left rounded-2xl px-4 py-3.5 sm:px-5 sm:py-4 flex items-center justify-between gap-3 cursor-pointer transition-transform duration-150 hover:-translate-y-0.5 active:translate-y-0"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <span
                  className="w-9 h-9 rounded-full shrink-0 flex items-center justify-center font-extrabold text-sm"
                  style={
                    isDone
                      ? {
                          backgroundColor: isHighContrast ? '#FFE838' : '#4E8C5B',
                          color: isHighContrast ? '#120624' : '#FAF7F2'
                        }
                      : isNext
                        ? {
                            backgroundColor: isHighContrast ? '#FFE838' : '#F5C94C',
                            color: '#262A30'
                          }
                        : {
                            backgroundColor:
                              tema === 'gradient-glow' || isHighContrast
                                ? 'rgba(255, 255, 255, 0.14)'
                                : 'rgba(61, 43, 31, 0.1)',
                            color: 'inherit'
                          }
                  }
                  aria-hidden="true"
                >
                  {isDone ? <CheckIcon className="w-4 h-4" /> : idx + 1}
                </span>

                <div className="min-w-0 space-y-0.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-extrabold text-base sm:text-lg leading-snug">
                      {fase.titulo}
                    </span>

                    {isNext && !isDone && (
                      <span
                        className="px-2.5 py-0.5 rounded-full text-xs font-extrabold"
                        style={{
                          backgroundColor: isHighContrast ? '#FFE838' : '#F5C94C',
                          color: '#262A30'
                        }}
                      >
                        Próxima
                      </span>
                    )}

                    {isDone && (
                      <span
                        className="px-2.5 py-0.5 rounded-full text-xs font-extrabold"
                        style={{
                          backgroundColor: isHighContrast
                            ? '#2B3340'
                            : tema === 'gradient-glow'
                              ? 'rgba(78, 197, 142, 0.2)'
                              : '#DDF3E4',
                          color: isHighContrast
                            ? '#FFE838'
                            : tema === 'gradient-glow'
                              ? '#8CF0BE'
                              : '#2B6B3A'
                        }}
                      >
                        Concluída
                      </span>
                    )}

                    {supportsAr && (
                      <span
                        className="px-2 py-0.5 rounded-full text-[11px] font-extrabold"
                        style={{
                          backgroundColor:
                            tema === 'gradient-glow' || isHighContrast
                              ? 'rgba(255, 255, 255, 0.12)'
                              : 'rgba(61, 43, 31, 0.08)',
                          color: mutedTextColor
                        }}
                      >
                        {modoVisual === 'webar' ? 'AR' : '3D'}
                      </span>
                    )}
                  </div>

                  <p className="text-xs sm:text-sm m-0 truncate" style={{ color: mutedTextColor }}>
                    {fase.descricao}
                  </p>
                </div>
              </div>

              <ForwardIcon className="w-5 h-5 shrink-0 opacity-80" strokeWidth={2.6} />
            </button>
          );
        })}
      </div>
    </ThemedModal>
  );
}
