import type React from 'react';
import { useEffect, useState } from 'react';
import { MODULOS_CATALOGO, type PerfilAlunoDTO } from '@inclusivamente/shared';
import { useSensory } from '../../context/SensoryContext';
import {
  api,
  type DesempenhoAlunoDTO,
  type DesempenhoPeriodo
} from '../../lib/api';
import { readLocalProgressCache } from '../../lib/progressSync';
import { ThemedModal } from './ThemedModal';

interface PerformanceDashboardModalProps {
  open: boolean;
  aluno: PerfilAlunoDTO | null;
  onClose: () => void;
}

const PERIODOS: { id: DesempenhoPeriodo; label: string }[] = [
  { id: '7d', label: 'Última semana' },
  { id: '30d', label: 'Último mês' },
  { id: 'all', label: 'Todo o período' }
];

function stripLeadingOrder(titulo: string): string {
  return titulo.replace(/^\d+\.\s*/, '');
}

function getPeriodoCutoff(periodo: DesempenhoPeriodo): number | null {
  if (periodo === '7d') return Date.now() - 7 * 24 * 60 * 60 * 1000;
  if (periodo === '30d') return Date.now() - 30 * 24 * 60 * 60 * 1000;
  return null;
}

function buildLocalFallbackDesempenho(
  alunoId: string,
  periodo: DesempenhoPeriodo
): DesempenhoAlunoDTO {
  const cache = readLocalProgressCache(alunoId);
  const cutoff = getPeriodoCutoff(periodo);

  const entries = Object.entries(cache);
  const filteredEntries = entries.filter(([, item]) => {
    if (!item.concluido) return false;
    if (cutoff === null) return true;
    const timestamp = Date.parse(item.atualizadoEm);
    return Number.isNaN(timestamp) ? true : timestamp >= cutoff;
  });

  const atividadesRealizadas = filteredEntries.length;
  const taxaAcertos = atividadesRealizadas > 0 ? 100 : 0;
  const tempoUsoMinutos = atividadesRealizadas > 0 ? Math.max(1, atividadesRealizadas * 3) : 0;

  const evolucaoPorModulo = MODULOS_CATALOGO.map((modulo) => {
    const totalFases = modulo.fases.length;
    const fasesConcluidas = modulo.fases.filter(
      (fase) => cache[`${modulo.id}:${fase.id}`]?.concluido
    ).length;
    const atividadesNoPeriodo = filteredEntries.filter(([key]) =>
      key.startsWith(`${modulo.id}:`)
    ).length;
    const percentual =
      totalFases > 0 ? Math.min(100, Math.round((fasesConcluidas / totalFases) * 100)) : 0;

    return {
      moduloId: modulo.id,
      titulo: modulo.titulo,
      fasesConcluidas,
      totalFases,
      percentual,
      atividadesNoPeriodo
    };
  });

  const ultimasAtividades = filteredEntries
    .map(([key, item]) => {
      const [moduloId, faseId] = key.split(':');
      return {
        id: key,
        moduloId: moduloId ?? '',
        faseId: faseId ?? '',
        tentativas: 1,
        tempoSegundos: 180,
        dicasUsadas: 0,
        concluido: item.concluido,
        registradoEm: item.atualizadoEm
      };
    })
    .sort((a, b) => Date.parse(b.registradoEm) - Date.parse(a.registradoEm))
    .slice(0, 10);

  return {
    periodo,
    atividadesRealizadas,
    taxaAcertos,
    tempoUsoMinutos,
    evolucaoPorModulo,
    ultimasAtividades
  };
}

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function formatMinutesLabel(minutes: number): string {
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const rem = minutes % 60;
  return rem > 0 ? `${hours}h ${rem}min` : `${hours}h`;
}

export function PerformanceDashboardModal({
  open,
  aluno,
  onClose
}: PerformanceDashboardModalProps) {
  const { prefs } = useSensory();
  const [periodo, setPeriodo] = useState<DesempenhoPeriodo>('all');
  const [desempenho, setDesempenho] = useState<DesempenhoAlunoDTO | null>(null);
  const [loading, setLoading] = useState(false);
  const [usingLocalData, setUsingLocalData] = useState(false);

  const tema = prefs.temaVisual;
  const isHighContrast = prefs.highContrast;
  const isDarkSurface = isHighContrast || tema === 'gradient-glow';

  useEffect(() => {
    if (!open || !aluno) return;
    let cancelled = false;

    async function load() {
      if (!aluno) return;
      if (aluno.id === 'local-preview') {
        if (!cancelled) {
          setDesempenho(buildLocalFallbackDesempenho(aluno.id, periodo));
          setUsingLocalData(true);
          setLoading(false);
        }
        return;
      }

      setLoading(true);
      try {
        const res = await api.getDesempenho(aluno.id, periodo);
        if (!cancelled) {
          setDesempenho(res.desempenho);
          setUsingLocalData(false);
        }
      } catch {
        if (!cancelled) {
          setDesempenho(buildLocalFallbackDesempenho(aluno.id, periodo));
          setUsingLocalData(true);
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
  }, [open, aluno, periodo]);

  function handlePrintReport() {
    if (!aluno || !desempenho || typeof window === 'undefined') return;
    const periodoLabel = PERIODOS.find((item) => item.id === periodo)?.label ?? 'Todo o período';
    const dataAtual = new Date().toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });

    const rowsHtml = desempenho.evolucaoPorModulo
      .map(
        (mod) => `
          <tr>
            <td>${escapeHtml(stripLeadingOrder(mod.titulo))}</td>
            <td>${mod.fasesConcluidas} de ${mod.totalFases}</td>
            <td>${mod.atividadesNoPeriodo}</td>
            <td>${mod.percentual}%</td>
          </tr>
        `
      )
      .join('');

    const html = `<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8" />
  <title>Relatório Pedagógico — ${escapeHtml(aluno.nomeApelido)}</title>
  <style>
    body {
      font-family: system-ui, -apple-system, 'Segoe UI', sans-serif;
      background: #FAF7F2;
      color: #242A33;
      margin: 0;
      padding: 32px;
      line-height: 1.5;
    }
    .sheet {
      max-width: 780px;
      margin: 0 auto;
      background: #FFFDF9;
      border: 1.5px solid #DDD2BE;
      border-radius: 16px;
      padding: 28px 32px;
    }
    h1 { margin: 0 0 6px; font-size: 22px; color: #242A33; }
    .meta { color: #525B66; font-size: 14px; margin-bottom: 20px; }
    .kpis { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; margin-bottom: 24px; }
    .kpi { background: #F4EDE0; border-radius: 12px; padding: 14px; }
    .kpi-label { font-size: 12px; color: #525B66; font-weight: 700; }
    .kpi-value { font-size: 22px; font-weight: 800; color: #242A33; margin-top: 4px; }
    table { width: 100%; border-collapse: collapse; margin-top: 8px; }
    th, td { text-align: left; padding: 10px 12px; border-bottom: 1px solid #E5DCCB; font-size: 14px; }
    th { background: #F4EDE0; font-weight: 800; color: #242A33; }
    .footer { margin-top: 24px; font-size: 12px; color: #6B5647; }
    @media print {
      body { background: #FAF7F2; padding: 0; }
      .sheet { border: none; padding: 16px; }
    }
  </style>
</head>
<body>
  <div class="sheet">
    <h1>Relatório Pedagógico — InclusivaMente Matemática</h1>
    <div class="meta">
      <strong>Estudante:</strong> ${escapeHtml(aluno.nomeApelido)} &nbsp;|&nbsp;
      <strong>Faixa etária:</strong> ${escapeHtml(aluno.faixaEtaria)} anos &nbsp;|&nbsp;
      <strong>Período:</strong> ${escapeHtml(periodoLabel)} &nbsp;|&nbsp;
      <strong>Data:</strong> ${escapeHtml(dataAtual)}
    </div>
    <div class="kpis">
      <div class="kpi">
        <div class="kpi-label">Atividades realizadas</div>
        <div class="kpi-value">${desempenho.atividadesRealizadas}</div>
      </div>
      <div class="kpi">
        <div class="kpi-label">Taxa de acertos</div>
        <div class="kpi-value">${desempenho.taxaAcertos}%</div>
      </div>
      <div class="kpi">
        <div class="kpi-label">Tempo de uso</div>
        <div class="kpi-value">${escapeHtml(formatMinutesLabel(desempenho.tempoUsoMinutos))}</div>
      </div>
    </div>
    <h2 style="font-size: 16px; margin: 0 0 8px;">Evolução por módulo</h2>
    <table>
      <thead>
        <tr>
          <th>Módulo</th>
          <th>Fases concluídas</th>
          <th>Atividades no período</th>
          <th>Progresso</th>
        </tr>
      </thead>
      <tbody>
        ${rowsHtml}
      </tbody>
    </table>
    <div class="footer">
      Gerado em ${escapeHtml(dataAtual)} pelo painel do mediador — InclusivaMente Matemática.
    </div>
  </div>
</body>
</html>`;

    const reportWindow = window.open('', '_blank', 'width=900,height=720');
    if (reportWindow) {
      reportWindow.document.open();
      reportWindow.document.write(html);
      reportWindow.document.close();
      reportWindow.focus();
      reportWindow.print();
    } else {
      window.print();
    }
  }

  const cardSurfaceStyle: React.CSSProperties = isHighContrast
    ? { backgroundColor: '#242A33', border: '2px solid #FFE838', color: '#FAF7F2' }
    : tema === 'gradient-glow'
    ? {
        backgroundColor: 'rgba(255, 255, 255, 0.08)',
        border: '1.5px solid rgba(207, 194, 232, 0.25)',
        color: '#FAF7F2'
      }
    : {
        backgroundColor: '#F5EFE4',
        border: '1.5px solid #DDD2BE',
        color: '#2D3138'
      };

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
    ? '#47C978'
    : '#39A96B';

  return (
    <ThemedModal
      open={open}
      onClose={onClose}
      title={aluno ? `Desempenho — ${aluno.nomeApelido}` : 'Desempenho'}
      subtitle="Acompanhe a evolução nas trilhas e gere relatórios pedagógicos."
      maxWidth="2xl"
    >
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filtro de período">
            {PERIODOS.map((item) => {
              const active = periodo === item.id;
              const style: React.CSSProperties = isHighContrast
                ? {
                    backgroundColor: active ? '#FFE838' : '#242A33',
                    color: active ? '#120624' : '#FAF7F2',
                    border: '2px solid #FFE838'
                  }
                : tema === 'gradient-glow'
                ? {
                    backgroundColor: active ? '#F7B928' : 'rgba(255, 255, 255, 0.08)',
                    color: active ? '#230A47' : '#FAF7F2',
                    border: '1.5px solid rgba(207, 194, 232, 0.28)'
                  }
                : {
                    backgroundColor: active ? '#2E6F9E' : '#F4EDE0',
                    color: active ? '#FAF7F2' : '#2D3138',
                    border: `1.5px solid ${active ? '#254961' : '#D6CCB8'}`
                  };

              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setPeriodo(item.id)}
                  style={style}
                  className="px-3.5 py-2 rounded-xl text-sm font-extrabold cursor-pointer transition-colors"
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          {desempenho && desempenho.atividadesRealizadas > 0 && (
            <button
              type="button"
              onClick={handlePrintReport}
              style={
                isHighContrast
                  ? {
                      backgroundColor: '#FFE838',
                      color: '#120624',
                      border: '2px solid #FAF7F2'
                    }
                  : tema === 'gradient-glow'
                  ? {
                      backgroundColor: '#47C978',
                      color: '#140529',
                      border: '1.5px solid #47C978'
                    }
                  : {
                      backgroundColor: '#39A96B',
                      color: '#FAF7F2',
                      border: '1.5px solid #2C8554'
                    }
              }
              className="px-4 py-2 rounded-xl text-sm font-extrabold cursor-pointer"
            >
              Gerar Relatório (PDF / Imprimir)
            </button>
          )}
        </div>

        {usingLocalData && (
          <div
            role="status"
            className="px-3.5 py-2 rounded-xl text-xs font-bold"
            style={{
              backgroundColor: isDarkSurface ? 'rgba(250, 247, 242, 0.1)' : '#FBF3DF',
              color: isDarkSurface ? '#FAF7F2' : '#3D2B1F',
              border: `1.5px solid ${isDarkSurface ? 'rgba(255, 232, 56, 0.4)' : '#E2C887'}`
            }}
          >
            Exibindo dados salvos neste dispositivo.
          </div>
        )}

        {loading ? (
          <div className="py-10 text-center text-sm font-bold" style={{ color: mutedTextColor }}>
            Carregando indicadores de desempenho...
          </div>
        ) : !desempenho || desempenho.atividadesRealizadas === 0 ? (
          <div
            style={cardSurfaceStyle}
            className="rounded-2xl p-8 text-center space-y-2"
          >
            <p className="text-lg font-extrabold m-0">Nenhuma atividade realizada ainda</p>
            <p className="text-sm m-0" style={{ color: mutedTextColor }}>
              Assim que {aluno?.nomeApelido ?? 'o estudante'} concluir atividades, os indicadores aparecerão aqui.
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <div style={cardSurfaceStyle} className="rounded-2xl p-4 space-y-1">
                <div className="text-xs font-extrabold uppercase tracking-wide" style={{ color: mutedTextColor }}>
                  Atividades realizadas
                </div>
                <div className="text-2xl font-extrabold">{desempenho.atividadesRealizadas}</div>
              </div>

              <div style={cardSurfaceStyle} className="rounded-2xl p-4 space-y-1">
                <div className="text-xs font-extrabold uppercase tracking-wide" style={{ color: mutedTextColor }}>
                  Taxa de acertos
                </div>
                <div className="text-2xl font-extrabold">{desempenho.taxaAcertos}%</div>
              </div>

              <div style={cardSurfaceStyle} className="rounded-2xl p-4 space-y-1">
                <div className="text-xs font-extrabold uppercase tracking-wide" style={{ color: mutedTextColor }}>
                  Tempo de uso
                </div>
                <div className="text-2xl font-extrabold">
                  {formatMinutesLabel(desempenho.tempoUsoMinutos)}
                </div>
              </div>
            </div>

            <div style={cardSurfaceStyle} className="rounded-2xl p-4 sm:p-5 space-y-4">
              <h3 className="text-base font-extrabold m-0">Evolução por módulo</h3>
              <div className="space-y-3.5">
                {desempenho.evolucaoPorModulo.map((mod) => (
                  <div key={mod.moduloId} className="space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                      <span className="font-bold">{stripLeadingOrder(mod.titulo)}</span>
                      <span className="text-xs font-extrabold" style={{ color: mutedTextColor }}>
                        {mod.fasesConcluidas}/{mod.totalFases} fases ({mod.percentual}%)
                      </span>
                    </div>
                    <div
                      role="progressbar"
                      aria-label={`Progresso em ${stripLeadingOrder(mod.titulo)}`}
                      aria-valuenow={mod.percentual}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      className="h-3 w-full rounded-full overflow-hidden"
                      style={{ backgroundColor: trackBg }}
                    >
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{
                          width: `${mod.percentual}%`,
                          backgroundColor: barFill
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </ThemedModal>
  );
}
