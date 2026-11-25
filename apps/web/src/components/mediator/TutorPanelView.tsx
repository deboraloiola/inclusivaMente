import React, { useState } from 'react';
import type { PerfilAlunoDTO } from '@inclusivamente/shared';
import { useSensory } from '../../context/SensoryContext';

interface TutorPanelViewProps {
  aluno: PerfilAlunoDTO;
  onBack: () => void;
}

export function TutorPanelView({ aluno, onBack }: TutorPanelViewProps) {
  const { prefs } = useSensory();
  const [reportNotice, setReportNotice] = useState('');

  function handleExportSummary() {
    const summary = {
      aluno: aluno.nomeApelido,
      faixaEtaria: aluno.faixaEtaria,
      preferenciasSensoriais: prefs,
      geradoEm: new Date().toISOString()
    };
    const blob = new Blob([JSON.stringify(summary, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `relatorio-${aluno.nomeApelido.toLowerCase()}.json`;
    link.click();
    URL.revokeObjectURL(url);
    setReportNotice('Resumo pedagógico exportado.');
  }

  return (
    <main className="min-h-screen bg-studio text-ink px-4 py-6 flex flex-col items-center">
      <div className="w-full max-w-4xl space-y-5">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-extrabold m-0">Painel do Tutor — {aluno.nomeApelido}</h1>
            <p className="text-ink-muted m-0 mt-1 text-sm font-semibold">
              Área protegida do mediador para acompanhamento e ajustes sensoriais.
            </p>
          </div>
          <div className="flex gap-2">
            <a href="/configuracoes" className="btn-pill bg-cream text-ink border-soft-border no-underline">
              Abrir Configurações
            </a>
            <button type="button" onClick={onBack} className="btn-pill bg-card text-ink border-soft-border">
              ← Voltar ao Hub
            </button>
          </div>
        </header>

        <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="card-tactile p-5 space-y-2">
            <h2 className="text-lg font-extrabold m-0">Resumo do perfil</h2>
            <p className="m-0 text-sm font-semibold text-ink-muted">Faixa etária: {aluno.faixaEtaria} anos</p>
            <p className="m-0 text-sm font-semibold text-ink-muted">
              Modo visual ativo:{' '}
              {prefs.lowSensory ? 'Low-Sensory' : prefs.highContrast ? 'Alto Contraste' : 'Tema Pastel Padrão'}
            </p>
            <p className="m-0 text-sm font-semibold text-ink-muted">
              Fonte OpenDyslexic: {prefs.openDyslexic ? 'Ativada' : 'Desativada'}
            </p>
          </div>

          <div className="card-tactile p-5 space-y-3">
            <h2 className="text-lg font-extrabold m-0">Protocolo de Aceitação VR (Modo Binóculo)</h2>
            <ul className="m-0 pl-5 text-sm space-y-1 max-w-[54ch]">
              <li>Triagem sensorial prévia com o mediador.</li>
              <li>Habituação curta de 3 a 5 minutos sem alça na cabeça.</li>
              <li>Cenário estacionário 3DoF com saída em 1 toque.</li>
            </ul>
          </div>
        </section>

        <section className="card-tactile p-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-extrabold m-0">Relatório pedagógico</h2>
            <p className="text-sm text-ink-muted m-0">
              {reportNotice || 'Exporte os dados atuais de perfil e conforto sensorial.'}
            </p>
          </div>
          <button
            type="button"
            onClick={handleExportSummary}
            className="btn-pill bg-deep-blue text-[#FAF7F2] border-[#254961]"
          >
            Baixar resumo
          </button>
        </section>
      </div>
    </main>
  );
}
