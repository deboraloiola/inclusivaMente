import React, { useState } from 'react';
import {
  AVATAR_IDS,
  FAIXAS_ETARIAS,
  type CreateAlunoInput,
  type EducadorPublico,
  type PerfilAlunoDTO,
  type TipoPerfil
} from '@inclusivamente/shared';
import { useSensory } from '../../context/SensoryContext';
import { api } from '../../lib/api';
import { syncBackgroundMusic } from '../../lib/bgMusic';
import { saveLocalAluno } from '../../lib/session';
import { AvatarBadge } from '../hud/AvatarBadge';
import { BackIcon, ForwardIcon } from '../hud/AppIcons';
import { SwitchToggle } from '../hud/SwitchToggle';

const AVATAR_LABELS: Record<(typeof AVATAR_IDS)[number], string> = {
  coruja: 'Coruja',
  raposa: 'Raposa',
  tartaruga: 'Tartaruga',
  panda: 'Panda',
  coelho: 'Coelho'
};

type AuthStep =
  | 'auth'
  | 'select-aluno'
  | 'create-name'
  | 'create-age'
  | 'create-avatar'
  | 'create-lgpd'
  | 'create-audio';

interface AuthPerfilViewProps {
  initialEducador: EducadorPublico | null;
  initialAlunos: PerfilAlunoDTO[];
  selectedAlunoId: string | null;
  initialStep?: 'auth' | 'select-aluno';
  onAuthenticated: (educador: EducadorPublico, alunos: PerfilAlunoDTO[]) => void;
  onLogout: () => void;
  onSelectAluno: (aluno: PerfilAlunoDTO) => void;
  onBack: () => void;
}

export function AuthPerfilView({
  initialEducador,
  initialAlunos,
  selectedAlunoId,
  initialStep,
  onAuthenticated,
  onLogout,
  onSelectAluno,
  onBack
}: AuthPerfilViewProps) {
  const { prefs, updatePrefs } = useSensory();
  const [step, setStep] = useState<AuthStep>(
    initialStep ?? (initialEducador || initialAlunos.length > 0 ? 'select-aluno' : 'auth')
  );
  const [createdAluno, setCreatedAluno] = useState<PerfilAlunoDTO | null>(null);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [educador, setEducador] = useState<EducadorPublico | null>(initialEducador);
  const [alunos, setAlunos] = useState<PerfilAlunoDTO[]>(initialAlunos);

  const [nome, setNome] = useState('');
  const [tipoPerfil, setTipoPerfil] = useState<TipoPerfil>('educador');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [showPass, setShowPass] = useState(false);

  const [nomeApelido, setNomeApelido] = useState('');
  const [faixaEtaria, setFaixaEtaria] = useState<(typeof FAIXAS_ETARIAS)[number]>('6-7');
  const [avatarId, setAvatarId] = useState<(typeof AVATAR_IDS)[number]>('coruja');
  const [consentimentoLgpd, setConsentimentoLgpd] = useState(false);

  const [statusError, setStatusError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleAuthSubmit(event: React.FormEvent) {
    event.preventDefault();
    setStatusError('');

    if (!email.trim() || !senha) {
      setStatusError('Informe seu e-mail e sua senha para continuar.');
      return;
    }

    setIsSubmitting(true);
    try {
      const authRes =
        authMode === 'register'
          ? await api.register({ nome: nome.trim() || 'Mediador', email: email.trim(), senha, tipoPerfil })
          : await api.login({ email: email.trim(), senha });

      const { alunos: fetched } = await api.listAlunos();
      setEducador(authRes.educador);
      setAlunos(fetched);
      onAuthenticated(authRes.educador, fetched);
      setStep(fetched.length > 0 ? 'select-aluno' : 'create-name');
    } catch (err) {
      setStatusError(err instanceof Error ? err.message : 'Não foi possível autenticar.');
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleFinishCreateAluno() {
    setStatusError('');
    if (!consentimentoLgpd) {
      setStatusError('Aceite o termo de consentimento LGPD para concluir o cadastro.');
      return;
    }

    const payload: CreateAlunoInput = {
      nomeApelido: nomeApelido.trim(),
      faixaEtaria,
      avatarId,
      consentimentoLgpd: true,
      versaoTermo: '1.0'
    };

    setIsSubmitting(true);
    try {
      if (educador) {
        const { aluno } = await api.createAluno(payload);
        setAlunos((prev) => [aluno, ...prev]);
        setCreatedAluno(aluno);
        setStep('create-audio');
        return;
      }

      const localAluno: PerfilAlunoDTO = {
        id: `local-${Date.now()}`,
        nomeApelido: payload.nomeApelido,
        faixaEtaria: payload.faixaEtaria,
        avatarId: payload.avatarId,
        criadoEm: new Date().toISOString()
      };
      const updated = saveLocalAluno(localAluno);
      setAlunos(updated);
      setCreatedAluno(localAluno);
      setStep('create-audio');
    } catch (err) {
      setStatusError(err instanceof Error ? err.message : 'Não foi possível salvar o perfil.');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="min-h-screen bg-studio text-ink px-4 py-6 flex flex-col items-center justify-center">
      <div className="w-full max-w-xl space-y-5">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              setStatusError('');
              if (step === 'auth') onBack();
              else if (step === 'select-aluno') setStep('auth');
              else if (step === 'create-name') setStep('select-aluno');
              else if (step === 'create-age') setStep('create-name');
              else if (step === 'create-avatar') setStep('create-age');
              else if (step === 'create-lgpd') setStep('create-avatar');
              else if (step === 'create-audio') setStep('select-aluno');
            }}
            className="btn-pill bg-cream text-ink border-soft-border"
          >
            <BackIcon />
            <span>{step === 'auth' ? 'Ver apresentação' : 'Voltar'}</span>
          </button>

          <div className="flex gap-2">
            {educador && (
              <button
                type="button"
                onClick={async () => {
                  await api.logout().catch(() => {});
                  setEducador(null);
                  onLogout();
                  setStep('auth');
                }}
                className="btn-pill bg-card text-ink border-soft-border"
              >
                Sair da conta
              </button>
            )}
          </div>
        </header>

        {statusError && (
          <div
            role="status"
            aria-live="polite"
            className="card-tactile bg-pink/35 border-pink-b p-4 font-bold text-ink"
          >
            {statusError}
          </div>
        )}

        {step === 'auth' && (
          <form onSubmit={handleAuthSubmit} className="card-tactile p-6 space-y-5" noValidate>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h1 className="text-2xl font-extrabold m-0">
                {authMode === 'login' ? 'Entrar como Mediador' : 'Criar conta de Mediador'}
              </h1>
              <button
                type="button"
                onClick={() => {
                  setStatusError('');
                  setAuthMode((m) => (m === 'login' ? 'register' : 'login'));
                }}
                className="btn-pill bg-card text-ink border-soft-border"
              >
                {authMode === 'login' ? 'Criar conta' : 'Já tenho conta'}
              </button>
            </div>

            {authMode === 'register' && (
              <>
                <label className="block space-y-1.5">
                  <span className="font-bold text-sm">Seu nome (obrigatório)</span>
                  <input
                    type="text"
                    value={nome}
                    onChange={(e) => setNome(e.target.value)}
                    autoComplete="name"
                    placeholder="Exemplo: Prof. Marina"
                    className="w-full min-h-[3rem] px-3.5 rounded-xl border-2 border-soft-border bg-card text-ink font-semibold"
                  />
                </label>

                <div className="space-y-1.5">
                  <span className="font-bold text-sm block">Tipo de perfil (obrigatório)</span>
                  <div role="group" aria-label="Tipo de perfil" className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      aria-pressed={tipoPerfil === 'educador'}
                      onClick={() => setTipoPerfil('educador')}
                      className={`btn-pill w-full ${
                        tipoPerfil === 'educador'
                          ? 'bg-mint-active text-ink border-mint-active-b'
                          : 'bg-card text-ink border-soft-border'
                      }`}
                    >
                      Educador {tipoPerfil === 'educador' ? '✓' : ''}
                    </button>
                    <button
                      type="button"
                      aria-pressed={tipoPerfil === 'responsavel'}
                      onClick={() => setTipoPerfil('responsavel')}
                      className={`btn-pill w-full ${
                        tipoPerfil === 'responsavel'
                          ? 'bg-mint-active text-ink border-mint-active-b'
                          : 'bg-card text-ink border-soft-border'
                      }`}
                    >
                      Responsável {tipoPerfil === 'responsavel' ? '✓' : ''}
                    </button>
                  </div>
                </div>
              </>
            )}

            <label className="block space-y-1.5">
              <span className="font-bold text-sm">E-mail (obrigatório)</span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                placeholder="exemplo@escola.br"
                className="w-full min-h-[3rem] px-3.5 rounded-xl border-2 border-soft-border bg-card text-ink font-semibold"
              />
            </label>

            <div className="space-y-1.5">
              <label htmlFor="mediator-pass" className="font-bold text-sm block">
                Senha (obrigatório)
              </label>
              <div className="flex gap-2">
                <input
                  id="mediator-pass"
                  type={showPass ? 'text' : 'password'}
                  value={senha}
                  onChange={(e) => setSenha(e.target.value)}
                  autoComplete={authMode === 'register' ? 'new-password' : 'current-password'}
                  placeholder="Mínimo 6 caracteres"
                  className="flex-1 min-h-[3rem] px-3.5 rounded-xl border-2 border-soft-border bg-card text-ink font-semibold"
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

            <div className="space-y-3 pt-1">
              <button
                type="submit"
                disabled={isSubmitting}
                className="btn-pill w-full bg-mint-active text-ink border-mint-active-b text-base"
              >
                {isSubmitting ? 'Entrando...' : authMode === 'login' ? 'Entrar →' : 'Criar conta e continuar →'}
              </button>

              <button
                type="button"
                onClick={() => {
                  setStatusError('');
                  setStep(alunos.length > 0 ? 'select-aluno' : 'create-name');
                }}
                className="btn-pill w-full bg-card text-ink border-soft-border"
              >
                Usar sem conta neste aparelho
              </button>
            </div>
          </form>
        )}

        {step === 'select-aluno' && (
          <section className="card-tactile p-6 space-y-5">
            <div>
              <h1 className="text-2xl font-extrabold m-0">Quem vai praticar agora?</h1>
              <p className="text-sm text-ink-muted m-0 mt-1">
                {educador ? `Conta: ${educador.nome}` : 'Perfis salvos neste aparelho'}
              </p>
            </div>

            {alunos.length > 0 ? (
              <div className="space-y-3">
                {alunos.map((item) => {
                  const isCurrent = item.id === selectedAlunoId;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onSelectAluno(item)}
                      className={`card-tactile w-full p-4 flex items-center justify-between gap-3 text-left cursor-pointer ${
                        isCurrent ? 'bg-mint border-mint-active-b' : 'bg-card'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <AvatarBadge avatarId={item.avatarId} size={44} />
                        <div>
                          <div className="font-extrabold text-lg">{item.nomeApelido}</div>
                          <div className="text-sm text-ink-muted font-semibold">{item.faixaEtaria} anos</div>
                        </div>
                      </div>
                      <span className="badge-choice-state font-extrabold">
                        {isCurrent ? 'Selecionada ✓' : 'Escolher →'}
                      </span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <p className="text-base text-ink-muted m-0">
                Nenhuma criança cadastrada ainda.
              </p>
            )}

            <button
              type="button"
              onClick={() => {
                setStatusError('');
                setNomeApelido('');
                setConsentimentoLgpd(false);
                setStep('create-name');
              }}
              className="btn-pill w-full bg-amber text-ink border-amber-b text-base"
            >
              + Cadastrar nova criança
            </button>
          </section>
        )}

        {step === 'create-name' && (
          <section className="card-tactile p-6 space-y-5">
            <span className="inline-block px-3 py-1 rounded-full bg-card border border-soft-border text-sm font-bold">
              Passo 1 de 4
            </span>
            <h1 className="text-2xl font-extrabold m-0">Qual é o nome ou apelido da criança?</h1>
            <label className="block space-y-2">
              <span className="font-bold text-sm">Nome ou apelido (obrigatório)</span>
              <input
                type="text"
                value={nomeApelido}
                onChange={(e) => setNomeApelido(e.target.value)}
                placeholder="Exemplo: Leo"
                className="w-full min-h-[3.25rem] px-4 rounded-xl border-2 border-soft-border bg-card text-ink text-lg font-bold"
              />
            </label>
            <button
              type="button"
              onClick={() => {
                if (nomeApelido.trim().length < 2) {
                  setStatusError('Informe um nome ou apelido com pelo menos 2 letras.');
                  return;
                }
                setStatusError('');
                setStep('create-age');
              }}
              className="btn-pill btn-cta-action w-full bg-mint-active text-ink border-mint-active-b"
            >
              Continuar →
            </button>
          </section>
        )}

        {step === 'create-age' && (
          <section className="card-tactile p-6 space-y-5">
            <span className="inline-block px-3 py-1 rounded-full bg-card border border-soft-border text-sm font-bold">
              Passo 2 de 4
            </span>
            <h1 className="text-2xl font-extrabold m-0">Qual a faixa etária de {nomeApelido}?</h1>
            <div className="grid grid-cols-2 gap-3">
              {FAIXAS_ETARIAS.map((faixa) => {
                const selected = faixaEtaria === faixa;
                return (
                  <button
                    key={faixa}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setFaixaEtaria(faixa)}
                    className={`btn-pill w-full min-h-[3.5rem] text-base ${
                      selected
                        ? 'bg-mint-active text-ink border-mint-active-b'
                        : 'bg-card text-ink border-soft-border'
                    }`}
                  >
                    {faixa} anos {selected ? '✓' : ''}
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              onClick={() => setStep('create-avatar')}
              className="btn-pill btn-cta-action w-full bg-mint-active text-ink border-mint-active-b"
            >
              Continuar →
            </button>
          </section>
        )}

        {step === 'create-avatar' && (
          <section className="card-tactile p-6 space-y-5">
            <span className="inline-block px-3 py-1 rounded-full bg-card border border-soft-border text-sm font-bold">
              Passo 3 de 4
            </span>
            <h1 className="text-2xl font-extrabold m-0">Escolha um companheiro</h1>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {AVATAR_IDS.map((id) => {
                const selected = avatarId === id;
                return (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setAvatarId(id)}
                    className={`btn-pill w-full flex-col py-3 min-h-[5.5rem] ${
                      selected
                        ? 'bg-sky-pastel text-ink border-sky-pastel-b'
                        : 'bg-card text-ink border-soft-border'
                    }`}
                  >
                    <AvatarBadge avatarId={id} size={42} />
                    <span>{AVATAR_LABELS[id]} {selected ? '✓' : ''}</span>
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              onClick={() => setStep('create-lgpd')}
              className="btn-pill btn-cta-action w-full bg-mint-active text-ink border-mint-active-b"
            >
              Continuar →
            </button>
          </section>
        )}

        {step === 'create-lgpd' && (
          <section className="card-tactile p-6 space-y-5">
            <span className="inline-block px-3 py-1 rounded-full bg-card border border-soft-border text-sm font-bold">
              Passo 4 de 4
            </span>
            <h1 className="text-2xl font-extrabold m-0">Consentimento LGPD</h1>
            <label className="flex items-start gap-3 p-4 rounded-xl bg-card border-2 border-soft-border cursor-pointer">
              <input
                type="checkbox"
                checked={consentimentoLgpd}
                onChange={(e) => setConsentimentoLgpd(e.target.checked)}
                className="mt-1 w-5 h-5 shrink-0"
              />
              <div className="space-y-1.5 text-base font-semibold max-w-[50ch]">
                <div className="font-bold">Aceito o Termo de Consentimento LGPD (obrigatório):</div>
                <ul className="m-0 pl-5 text-sm space-y-1 text-ink-muted">
                  <li>Registro mínimo de apelido, faixa etária e progresso educacional.</li>
                  <li>Nenhuma imagem da câmera é capturada ou enviada ao servidor.</li>
                </ul>
              </div>
            </label>
            <button
              type="button"
              disabled={isSubmitting}
              onClick={handleFinishCreateAluno}
              className="btn-pill w-full bg-mint-active text-ink border-mint-active-b text-base"
            >
              <span>{isSubmitting ? 'Salvando perfil...' : 'Salvar perfil e configurar sons'}</span>
              {!isSubmitting && <ForwardIcon />}
            </button>
          </section>
        )}

        {step === 'create-audio' && createdAluno && (
          <section className="card-tactile p-6 space-y-5">
            <span className="inline-block px-3 py-1 rounded-full bg-card border border-soft-border text-sm font-bold">
              Preferências de som
            </span>
            <div className="space-y-1.5">
              <h1 className="text-2xl font-extrabold m-0">
                Como {createdAluno.nomeApelido} prefere os sons?
              </h1>
              <p className="text-sm text-ink-muted m-0">
                Você pode alterar essas opções a qualquer momento nas Configurações.
              </p>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between gap-4 p-4 rounded-2xl bg-card border-2 border-soft-border">
                <div className="space-y-0.5">
                  <div id="onboarding-remove-sfx" className="font-extrabold text-[0.95rem]">
                    Remover efeitos sonoros
                  </div>
                  <p className="text-xs sm:text-sm text-ink-muted m-0">
                    Desativa cliques, encaixes, trocas e sons de conclusão.
                  </p>
                </div>
                <SwitchToggle
                  checked={prefs.volEfeitos === 0}
                  ariaLabelledBy="onboarding-remove-sfx"
                  onChange={(removeSfx) => updatePrefs({ volEfeitos: removeSfx ? 0 : 70 })}
                />
              </div>

              <div className="flex items-center justify-between gap-4 p-4 rounded-2xl bg-card border-2 border-soft-border">
                <div className="space-y-0.5">
                  <div id="onboarding-remove-music" className="font-extrabold text-[0.95rem]">
                    Remover música de fundo
                  </div>
                  <p className="text-xs sm:text-sm text-ink-muted m-0">
                    Mantém a música ambiente desativada durante o uso.
                  </p>
                </div>
                <SwitchToggle
                  checked={prefs.volMusica === 0}
                  ariaLabelledBy="onboarding-remove-music"
                  onChange={(removeMusic) => {
                    const nextVol = removeMusic ? 0 : 35;
                    updatePrefs({ volMusica: nextVol });
                    syncBackgroundMusic(nextVol, prefs.lowSensory);
                  }}
                />
              </div>

              <div className="flex items-center justify-between gap-4 p-4 rounded-2xl bg-card border-2 border-soft-border">
                <div className="space-y-0.5">
                  <div id="onboarding-remove-all" className="font-extrabold text-[0.95rem]">
                    Remover todos os sons
                  </div>
                  <p className="text-xs sm:text-sm text-ink-muted m-0">
                    Silencia efeitos sonoros, música de fundo e leitura de voz.
                  </p>
                </div>
                <SwitchToggle
                  checked={
                    prefs.volEfeitos === 0 &&
                    prefs.volMusica === 0 &&
                    prefs.volVoz === 0 &&
                    !prefs.ttsAtivo
                  }
                  ariaLabelledBy="onboarding-remove-all"
                  onChange={(removeAll) => {
                    if (removeAll) {
                      updatePrefs({ volEfeitos: 0, volMusica: 0, volVoz: 0, ttsAtivo: false });
                      syncBackgroundMusic(0, prefs.lowSensory);
                    } else {
                      updatePrefs({ volEfeitos: 70, volMusica: 35, volVoz: 85 });
                      syncBackgroundMusic(35, prefs.lowSensory);
                    }
                  }}
                />
              </div>
            </div>

            <button
              type="button"
              onClick={() => onSelectAluno(createdAluno)}
              className="btn-pill btn-cta-action w-full bg-mint-active text-ink border-mint-active-b text-base"
            >
              <span>Entrar nas atividades</span>
              <ForwardIcon />
            </button>
          </section>
        )}
      </div>
    </main>
  );
}
