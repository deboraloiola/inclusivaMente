import React, { useState } from 'react';
import {
  AVATAR_IDS,
  FAIXAS_ETARIAS,
  type CreateAlunoInput,
  type PerfilAlunoDTO
} from '@inclusivamente/shared';
import { api } from '../../lib/api';
import { AvatarBadge } from '../hud/AvatarBadge';

const AVATAR_LABELS: Record<(typeof AVATAR_IDS)[number], string> = {
  coruja: 'Coruja',
  raposa: 'Raposa',
  tartaruga: 'Tartaruga',
  panda: 'Panda',
  coelho: 'Coelho'
};

interface AuthPerfilViewProps {
  onSelectAluno: (aluno: PerfilAlunoDTO) => void;
  onBack: () => void;
}

export function AuthPerfilView({ onSelectAluno, onBack }: AuthPerfilViewProps) {
  const [authMode, setAuthMode] = useState<'login' | 'register'>('register');
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [showPass, setShowPass] = useState(false);

  const [nomeApelido, setNomeApelido] = useState('');
  const [faixaEtaria, setFaixaEtaria] = useState<(typeof FAIXAS_ETARIAS)[number]>('6-7');
  const [avatarId, setAvatarId] = useState<(typeof AVATAR_IDS)[number]>('coruja');
  const [consentimentoLgpd, setConsentimentoLgpd] = useState(false);

  const [statusError, setStatusError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setStatusError('');

    if (!consentimentoLgpd) {
      setStatusError('Aceite o termo de consentimento LGPD para cadastrar o perfil da criança.');
      return;
    }

    if (!nomeApelido.trim() || nomeApelido.trim().length < 2) {
      setStatusError('Informe o nome ou apelido da criança com pelo menos 2 letras.');
      return;
    }

    const alunoPayload: CreateAlunoInput = {
      nomeApelido: nomeApelido.trim(),
      faixaEtaria,
      avatarId,
      consentimentoLgpd: true,
      versaoTermo: '1.0'
    };

    setIsSubmitting(true);
    try {
      if (email.trim() && senha) {
        if (authMode === 'register') {
          await api.register({ nome: nome.trim() || 'Mediador', email: email.trim(), senha });
        } else {
          await api.login({ email: email.trim(), senha });
        }
        const { aluno } = await api.createAluno(alunoPayload);
        onSelectAluno(aluno);
        return;
      }

      onSelectAluno({
        id: 'local-preview',
        nomeApelido: alunoPayload.nomeApelido,
        faixaEtaria: alunoPayload.faixaEtaria,
        avatarId: alunoPayload.avatarId,
        criadoEm: new Date().toISOString()
      });
    } catch (err) {
      setStatusError(err instanceof Error ? err.message : 'Não foi possível concluir o cadastro.');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="min-h-screen bg-studio text-ink px-4 py-6 flex flex-col items-center">
      <div className="w-full max-w-4xl space-y-5">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-extrabold m-0">Conta do Mediador e Perfil da Criança</h1>
            <p className="text-ink-muted m-0 mt-1 max-w-[58ch]">
              Coletamos apenas apelido e faixa etária para personalizar as atividades.
            </p>
          </div>
          <div className="flex gap-2">
            <a href="/configuracoes" className="btn-pill bg-cream text-ink border-soft-border no-underline">
              Configurações
            </a>
            <button
              type="button"
              onClick={onBack}
              className="btn-pill bg-card text-ink border-soft-border"
            >
              ← Onboarding
            </button>
          </div>
        </header>

        {statusError && (
          <div
            role="status"
            aria-live="polite"
            className="card-tactile bg-pink/35 border-pink-b p-4 font-bold text-ink max-w-[58ch]"
          >
            {statusError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-2 gap-5" noValidate>
          <section className="card-tactile p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-lg font-extrabold m-0">1. Acesso do Mediador (opcional no preview)</h2>
              <button
                type="button"
                onClick={() => setAuthMode((m) => (m === 'register' ? 'login' : 'register'))}
                className="btn-pill bg-card text-ink border-soft-border"
              >
                {authMode === 'register' ? 'Já tenho conta' : 'Criar conta'}
              </button>
            </div>

            {authMode === 'register' && (
              <label className="block space-y-1.5">
                <span className="font-bold text-sm">Nome do educador ou responsável (opcional)</span>
                <input
                  type="text"
                  value={nome}
                  onChange={(e) => setNome(e.target.value)}
                  autoComplete="name"
                  placeholder="Exemplo: Prof. Marina"
                  className="w-full min-h-[2.85rem] px-3 rounded-xl border-2 border-soft-border bg-card text-ink font-semibold"
                />
              </label>
            )}

            <label className="block space-y-1.5">
              <span className="font-bold text-sm">E-mail (opcional no modo local)</span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                placeholder="exemplo@escola.br"
                className="w-full min-h-[2.85rem] px-3 rounded-xl border-2 border-soft-border bg-card text-ink font-semibold"
              />
            </label>

            <div className="space-y-1.5">
              <label htmlFor="mediator-password" className="font-bold text-sm block">
                Senha (opcional no modo local)
              </label>
              <div className="flex gap-2">
                <input
                  id="mediator-password"
                  type={showPass ? 'text' : 'password'}
                  value={senha}
                  onChange={(e) => setSenha(e.target.value)}
                  autoComplete={authMode === 'register' ? 'new-password' : 'current-password'}
                  placeholder="Mínimo 6 caracteres"
                  className="flex-1 min-h-[2.85rem] px-3 rounded-xl border-2 border-soft-border bg-card text-ink font-semibold"
                />
                <button
                  type="button"
                  aria-pressed={showPass}
                  onClick={() => setShowPass((v) => !v)}
                  className="btn-pill bg-card text-ink border-soft-border"
                >
                  {showPass ? 'Ocultar' : 'Mostrar'}
                </button>
              </div>
            </div>
          </section>

          <section className="card-tactile p-5 space-y-4">
            <h2 className="text-lg font-extrabold m-0">2. Perfil da Criança</h2>

            <label className="block space-y-1.5">
              <span className="font-bold text-sm">Nome ou apelido da criança (obrigatório)</span>
              <input
                type="text"
                value={nomeApelido}
                onChange={(e) => setNomeApelido(e.target.value)}
                placeholder="Exemplo: Leo"
                required
                className="w-full min-h-[2.85rem] px-3 rounded-xl border-2 border-soft-border bg-card text-ink font-semibold"
              />
            </label>

            <div className="space-y-1.5">
              <span className="font-bold text-sm block">Faixa etária (obrigatório)</span>
              <div className="grid grid-cols-4 gap-2">
                {FAIXAS_ETARIAS.map((faixa) => (
                  <button
                    key={faixa}
                    type="button"
                    aria-pressed={faixaEtaria === faixa}
                    onClick={() => setFaixaEtaria(faixa)}
                    className={`btn-pill w-full ${
                      faixaEtaria === faixa
                        ? 'bg-mint-active text-ink border-mint-active-b'
                        : 'bg-card text-ink border-soft-border'
                    }`}
                  >
                    {faixa} anos
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <span className="font-bold text-sm block">Escolha um companheiro</span>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                {AVATAR_IDS.map((id) => (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={avatarId === id}
                    onClick={() => setAvatarId(id)}
                    className={`btn-pill w-full text-sm flex-col py-2.5 ${
                      avatarId === id
                        ? 'bg-sky-pastel text-ink border-sky-pastel-b'
                        : 'bg-card text-ink border-soft-border'
                    }`}
                  >
                    <AvatarBadge avatarId={id} size={36} />
                    <span>{AVATAR_LABELS[id]}</span>
                  </button>
                ))}
              </div>
            </div>

            <label className="flex items-start gap-3 p-3 rounded-xl bg-card border-2 border-soft-border cursor-pointer">
              <input
                type="checkbox"
                checked={consentimentoLgpd}
                onChange={(e) => setConsentimentoLgpd(e.target.checked)}
                className="mt-1 w-5 h-5"
              />
              <span className="text-sm font-semibold max-w-[54ch]">
                Aceito o Termo de Consentimento LGPD (obrigatório): autorizo o registro mínimo de apelido, faixa etária e progresso educacional, sem captura ou envio de imagens da câmera.
              </span>
            </label>

            <button
              type="submit"
              disabled={isSubmitting}
              className="btn-pill w-full bg-mint-active text-ink border-mint-active-b text-base"
            >
              {isSubmitting ? 'Salvando perfil...' : 'Entrar no Hub de Trilhas →'}
            </button>
          </section>
        </form>
      </div>
    </main>
  );
}
