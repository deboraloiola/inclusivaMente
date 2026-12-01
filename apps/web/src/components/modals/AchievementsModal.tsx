import type React from 'react';
import { useEffect, useState } from 'react';
import { MODULOS_CATALOGO, type PerfilAlunoDTO } from '@inclusivamente/shared';
import { useSensory } from '../../context/SensoryContext';
import { api, type ConquistaAlunoDTO } from '../../lib/api';
import { readLocalProgressCache } from '../../lib/progressSync';
import { ThemedModal } from './ThemedModal';

interface AchievementsModalProps {
  open: boolean;
  aluno: PerfilAlunoDTO | null;
  onClose: () => void;
}

const LOCAL_CONQUISTAS_CATALOGO: { id: string; titulo: string; descricao: string; moduloId?: string }[] = [
  {
    id: 'primeira-atividade',
    titulo: 'Primeiro Passo',
    descricao: 'Concluiu sua primeira atividade no InclusivaMente'
  },
  {
    id: 'modulo-seriacao',
    titulo: 'Explorador da Ordem',
    descricao: 'Concluiu a trilha Comece por aqui',
    moduloId: 'seriacao'
  },
  {
    id: 'modulo-numeros-associacao',
    titulo: 'Mestre dos Símbolos',
    descricao: 'Concluiu a trilha O que são números',
    moduloId: 'numeros-associacao'
  },
  {
    id: 'modulo-contagem-sequencia',
    titulo: 'Guardião da Sequência',
    descricao: 'Concluiu a trilha Contagem e ordenação',
    moduloId: 'contagem-sequencia'
  },
  {
    id: 'modulo-associacao-um-para-um',
    titulo: 'Amigo dos Números',
    descricao: 'Concluiu a trilha Associação 1:1',
    moduloId: 'associacao-um-para-um'
  },
  {
    id: 'modulo-sistema-decimal',
    titulo: 'Construtor Decimal',
    descricao: 'Concluiu a trilha Sistema Decimal',
    moduloId: 'sistema-decimal'
  },
  {
    id: 'modulo-operacoes',
    titulo: 'Mestre das Operações',
    descricao: 'Concluiu a trilha Operações',
    moduloId: 'operacoes'
  },
  {
    id: 'modulo-geometria-espacial',
    titulo: 'Arquiteto 3D',
    descricao: 'Concluiu a trilha Geometria Espacial',
    moduloId: 'geometria-espacial'
  }
];

function buildLocalFallbackConquistas(alunoId: string): ConquistaAlunoDTO[] {
  const cache = readLocalProgressCache(alunoId);
  const completedEntries = Object.entries(cache).filter(([, item]) => item.concluido);
  const earliestCompletedDate =
    completedEntries
      .map(([, item]) => item.atualizadoEm)
      .sort((a, b) => Date.parse(a) - Date.parse(b))[0] ?? null;

  return LOCAL_CONQUISTAS_CATALOGO.map((item) => {
    if (item.id === 'primeira-atividade') {
      const unlocked = completedEntries.length > 0;
      return {
        id: item.id,
        titulo: item.titulo,
        descricao: item.descricao,
        desbloqueada: unlocked,
        desbloqueadaEm: unlocked ? earliestCompletedDate : null
      };
    }

    const modulo = MODULOS_CATALOGO.find((m) => m.id === item.moduloId);
    if (!modulo || modulo.fases.length === 0) {
      return {
        id: item.id,
        titulo: item.titulo,
        descricao: item.descricao,
        desbloqueada: false,
        desbloqueadaEm: null
      };
    }

    const allDone = modulo.fases.every((fase) => cache[`${modulo.id}:${fase.id}`]?.concluido);
    const latestDate = allDone
      ? modulo.fases
          .map((fase) => cache[`${modulo.id}:${fase.id}`]?.atualizadoEm ?? '')
          .filter(Boolean)
          .sort((a, b) => Date.parse(b) - Date.parse(a))[0] ?? null
      : null;

    return {
      id: item.id,
      titulo: item.titulo,
      descricao: item.descricao,
      desbloqueada: allDone,
      desbloqueadaEm: latestDate
    };
  });
}

function formatDatePtBr(iso: string | null): string {
  if (!iso) return '';
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return '';
  return parsed.toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  });
}

function MedalIcon({ unlocked, color }: { unlocked: boolean; color: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className="w-7 h-7 shrink-0"
      fill="none"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="9" r="6" fill={unlocked ? color : 'none'} fillOpacity={unlocked ? 0.2 : 0} />
      <path d="M9.5 14.5 8 21l4-2 4 2-1.5-6.5" />
      {unlocked && <path d="m9.5 9 1.7 1.7 3.3-3.4" />}
    </svg>
  );
}

export function AchievementsModal({ open, aluno, onClose }: AchievementsModalProps) {
  const { prefs } = useSensory();
  const [conquistas, setConquistas] = useState<ConquistaAlunoDTO[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const tema = prefs.temaVisual;
  const isHighContrast = prefs.highContrast;

  useEffect(() => {
    if (!open || !aluno) return;
    let cancelled = false;

    async function load() {
      if (!aluno) return;
      if (aluno.id === 'local-preview') {
        if (!cancelled) {
          const fallback = buildLocalFallbackConquistas(aluno.id);
          setConquistas(fallback);
          setSelectedId(fallback[0]?.id ?? null);
          setLoading(false);
        }
        return;
      }

      setLoading(true);
      try {
        const res = await api.getConquistas(aluno.id);
        if (!cancelled) {
          setConquistas(res.conquistas);
          setSelectedId(res.conquistas[0]?.id ?? null);
        }
      } catch {
        if (!cancelled) {
          const fallback = buildLocalFallbackConquistas(aluno.id);
          setConquistas(fallback);
          setSelectedId(fallback[0]?.id ?? null);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [open, aluno]);

  const unlockedCount = conquistas.filter((item) => item.desbloqueada).length;
  const totalCount = conquistas.length;
  const progressPct = totalCount > 0 ? Math.round((unlockedCount / totalCount) * 100) : 0;
  const selected = conquistas.find((item) => item.id === selectedId) ?? null;

  const mutedTextColor = isHighContrast
    ? '#D4DCE6'
    : tema === 'gradient-glow'
    ? '#CFC2E8'
    : '#525B66';

  const trackBg = isHighContrast
    ? '#374151'
    : tema === 'gradient-glow'
    ? 'rgba(250, 247, 242, 0.16)'
    : '#E5DCCB';

  const barFill = isHighContrast
    ? '#FFE838'
    : tema === 'gradient-glow'
    ? '#F7B928'
    : '#39A96B';

  function getBadgeCardStyle(unlocked: boolean, isSelected: boolean): React.CSSProperties {
    if (isHighContrast) {
      return {
        backgroundColor: unlocked ? '#244C3D' : '#242A33',
        border: `2px solid ${isSelected ? '#FFE838' : unlocked ? '#86EFAC' : '#64748B'}`,
        color: '#FAF7F2'
      };
    }
    if (tema === 'gradient-glow') {
      return {
        backgroundColor: unlocked ? 'rgba(71, 201, 120, 0.2)' : 'rgba(255, 255, 255, 0.06)',
        border: `2px solid ${isSelected ? '#F7B928' : unlocked ? '#47C978' : 'rgba(207, 194, 232, 0.22)'}`,
        color: '#FAF7F2'
      };
    }
    return {
      backgroundColor: unlocked ? '#E3F3E8' : '#F3EDE1',
      border: `2px solid ${isSelected ? '#2E6F9E' : unlocked ? '#86C79F' : '#DCD2BF'}`,
      color: '#2D3138'
    };
  }

  function getDetailPanelStyle(): React.CSSProperties {
    if (isHighContrast) {
      return { backgroundColor: '#242A33', border: '2px solid #FFE838', color: '#FAF7F2' };
    }
    if (tema === 'gradient-glow') {
      return {
        backgroundColor: 'rgba(255, 255, 255, 0.09)',
        border: '1.5px solid rgba(247, 185, 40, 0.45)',
        color: '#FAF7F2'
      };
    }
    return {
      backgroundColor: '#FBF4E2',
      border: '1.5px solid #E3CE98',
      color: '#2D3138'
    };
  }

  return (
    <ThemedModal
      open={open}
      onClose={onClose}
      title={aluno ? `${aluno.nomeApelido}, essas são as suas medalhas` : 'Essas são as suas medalhas'}
      subtitle="Cada trilha concluída desbloqueia uma medalha especial."
      maxWidth="2xl"
    >
      <div className="space-y-5">
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm font-extrabold">
            <span>Progresso geral</span>
            <span style={{ color: mutedTextColor }}>
              {unlockedCount} de {totalCount} medalhas ({progressPct}%)
            </span>
          </div>
          <div
            role="progressbar"
            aria-label="Progresso de conquistas"
            aria-valuenow={progressPct}
            aria-valuemin={0}
            aria-valuemax={100}
            className="h-3 w-full rounded-full overflow-hidden"
            style={{ backgroundColor: trackBg }}
          >
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{ width: `${progressPct}%`, backgroundColor: barFill }}
            />
          </div>
        </div>

        {loading ? (
          <div className="py-10 text-center text-sm font-bold" style={{ color: mutedTextColor }}>
            Carregando medalhas...
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {conquistas.map((item) => {
                const isSelected = item.id === selectedId;
                const iconColor = item.desbloqueada
                  ? isHighContrast
                    ? '#FFE838'
                    : tema === 'gradient-glow'
                    ? '#F7B928'
                    : '#2E8B57'
                  : mutedTextColor;

                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => setSelectedId(item.id)}
                    style={getBadgeCardStyle(item.desbloqueada, isSelected)}
                    className="rounded-2xl p-3.5 text-left flex flex-col justify-between gap-2.5 cursor-pointer transition-transform duration-150 hover:-translate-y-0.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <MedalIcon unlocked={item.desbloqueada} color={iconColor} />
                      <span
                        className="px-3 py-1 rounded-full text-xs sm:text-[0.85rem] font-extrabold whitespace-nowrap"
                        style={{
                          backgroundColor: item.desbloqueada
                            ? isHighContrast
                              ? '#FFE838'
                              : '#D4B452'
                            : 'rgba(120, 128, 138, 0.2)',
                          color: item.desbloqueada ? '#242A33' : mutedTextColor
                        }}
                      >
                        {item.desbloqueada ? 'Conquistada' : 'Em aberto'}
                      </span>
                    </div>

                    <div className="space-y-1">
                      <div className="font-extrabold text-base sm:text-lg leading-snug sm:leading-none">{item.titulo}</div>
                      <div className="text-xs leading-snug" style={{ color: mutedTextColor }}>
                        {item.desbloqueada && item.desbloqueadaEm
                          ? `Em ${formatDatePtBr(item.desbloqueadaEm)}`
                          : item.descricao}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {selected && (
              <div style={getDetailPanelStyle()} className="rounded-2xl p-4 space-y-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-extrabold text-lg sm:text-xl">{selected.titulo}</span>
                  {selected.desbloqueada && selected.desbloqueadaEm && (
                    <span className="text-xs font-bold" style={{ color: mutedTextColor }}>
                      Desbloqueada em {formatDatePtBr(selected.desbloqueadaEm)}
                    </span>
                  )}
                </div>
                <p className="text-sm m-0" style={{ color: mutedTextColor }}>
                  {selected.desbloqueada
                    ? `Parabéns! ${selected.descricao}.`
                    : `Como conquistar: ${selected.descricao}.`}
                </p>
              </div>
            )}
          </>
        )}
      </div>
    </ThemedModal>
  );
}
