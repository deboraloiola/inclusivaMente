import React, { useEffect, useId, useState } from 'react';
import type { EducadorPublico, TipoPerfil, UpdateEducadorInput } from '@inclusivamente/shared';
import { useSensory } from '../../context/SensoryContext';
import { api } from '../../lib/api';
import { ThemedModal } from './ThemedModal';

export interface AccountSettingsModalProps {
  open: boolean;
  educador: EducadorPublico | null;
  onUpdated: (educador: EducadorPublico) => void;
  onDeleted?: () => void;
  onClose: () => void;
}

export function AccountSettingsModal({
  open,
  educador,
  onUpdated,
  onDeleted,
  onClose
}: AccountSettingsModalProps) {
  const { prefs } = useSensory();
  const baseId = useId();
  const tema = prefs.temaVisual;
  const isHighContrast = prefs.highContrast;

  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [tipoPerfil, setTipoPerfil] = useState<TipoPerfil>('educador');
  const [senha, setSenha] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deletePhrase, setDeletePhrase] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (open && educador) {
      setNome(educador.nome);
      setEmail(educador.email);
      setTipoPerfil(educador.tipoPerfil);
      setSenha('');
      setShowPass(false);
      setErrorMessage('');
      setSuccessMessage('');
      setShowDeleteConfirm(false);
      setDeletePhrase('');
      setIsDeleting(false);
    }
  }, [open, educador]);

  const inputStyle = (): React.CSSProperties => {
    if (isHighContrast) {
      return { backgroundColor: '#1B2027', color: '#FAF7F2', border: '1.5px solid #FFE838' };
    }
    if (tema === 'gradient-glow') {
      return {
        backgroundColor: 'rgba(255, 255, 255, 0.08)',
        color: '#FAF7F2',
        border: '1.5px solid rgba(207, 194, 232, 0.35)'
      };
    }
    return { backgroundColor: '#FCF9F2', color: '#2D3138', border: '1.5px solid #C9BEB0' };
  };

  const buttonStyle = (variant: 'primary' | 'secondary'): React.CSSProperties => {
    if (isHighContrast) {
      return variant === 'primary'
        ? { backgroundColor: '#FFE838', color: '#120624', border: '2px solid #FAF7F2' }
        : { backgroundColor: '#242A33', color: '#FAF7F2', border: '1.5px solid #7E8B9E' };
    }
    if (tema === 'gradient-glow') {
      return variant === 'primary'
        ? { backgroundColor: '#47C978', color: '#140529', border: '1.5px solid #47C978' }
        : {
            backgroundColor: 'rgba(255, 255, 255, 0.1)',
            color: '#FAF7F2',
            border: '1px solid rgba(207, 194, 232, 0.28)'
          };
    }
    return variant === 'primary'
      ? { backgroundColor: '#C8ECD8', color: '#1F3A2B', border: '1.5px solid #72B790' }
      : { backgroundColor: '#F3ECE0', color: '#2D3138', border: '1.5px solid #C9BEB0' };
  };

  const feedbackStyle = (kind: 'success' | 'error'): React.CSSProperties => {
    if (isHighContrast) {
      return { backgroundColor: '#242A33', color: '#FFE838', border: '1.5px solid #FFE838' };
    }
    if (tema === 'gradient-glow') {
      return kind === 'success'
        ? {
            backgroundColor: 'rgba(71, 201, 120, 0.18)',
            color: '#FAF7F2',
            border: '1px solid rgba(71, 201, 120, 0.45)'
          }
        : {
            backgroundColor: 'rgba(244, 162, 138, 0.2)',
            color: '#FAF7F2',
            border: '1px solid rgba(244, 162, 138, 0.5)'
          };
    }
    return kind === 'success'
      ? { backgroundColor: '#E6F3EC', color: '#264436', border: '1.5px solid #9ECAB3' }
      : { backgroundColor: '#F7E3DE', color: '#4A2C27', border: '1.5px solid #D8A79C' };
  };

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    const trimmedNome = nome.trim();
    const trimmedEmail = email.trim().toLowerCase();

    if (trimmedNome.length < 2) {
      setErrorMessage('Informe seu nome com pelo menos 2 caracteres.');
      return;
    }

    if (!trimmedEmail.includes('@') || !trimmedEmail.includes('.')) {
      setErrorMessage('Informe um e-mail válido.');
      return;
    }

    if (senha.length > 0 && senha.length < 6) {
      setErrorMessage('A nova senha precisa ter pelo menos 6 caracteres.');
      return;
    }

    const payload: UpdateEducadorInput = {
      nome: trimmedNome,
      email: trimmedEmail,
      tipoPerfil
    };

    if (senha.length >= 6) {
      payload.senha = senha;
    }

    setIsSubmitting(true);
    try {
      const res = await api.updateEducador(payload);
      onUpdated(res.educador);
      setSenha('');
      setSuccessMessage('Dados da conta atualizados com sucesso.');
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Não foi possível atualizar os dados da conta.'
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <ThemedModal
      open={open}
      onClose={onClose}
      title="Minha conta"
      subtitle="Atualize os dados do seu perfil de mediador."
      maxWidth="lg"
    >
      {!educador ? (
        <p className="text-sm m-0">Nenhuma conta conectada no momento.</p>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          {errorMessage && (
            <div
              role="status"
              aria-live="polite"
              style={feedbackStyle('error')}
              className="px-4 py-2.5 rounded-xl text-sm font-bold"
            >
              {errorMessage}
            </div>
          )}

          {successMessage && (
            <div
              role="status"
              aria-live="polite"
              style={feedbackStyle('success')}
              className="px-4 py-2.5 rounded-xl text-sm font-bold"
            >
              {successMessage}
            </div>
          )}

          <label className="block space-y-1.5">
            <span className="text-sm font-bold block">Nome</span>
            <input
              type="text"
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              autoComplete="name"
              style={inputStyle()}
              className="w-full min-h-[2.9rem] px-3.5 rounded-xl text-sm font-semibold"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="text-sm font-bold block">E-mail</span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              style={inputStyle()}
              className="w-full min-h-[2.9rem] px-3.5 rounded-xl text-sm font-semibold"
            />
          </label>

          <div className="space-y-1.5">
            <span className="text-sm font-bold block">Tipo de perfil</span>
            <div role="group" aria-label="Tipo de perfil" className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                aria-pressed={tipoPerfil === 'educador'}
                onClick={() => setTipoPerfil('educador')}
                style={buttonStyle(tipoPerfil === 'educador' ? 'primary' : 'secondary')}
                className="min-h-[2.8rem] px-4 rounded-xl text-sm font-extrabold cursor-pointer"
              >
                Educador {tipoPerfil === 'educador' ? '✓' : ''}
              </button>
              <button
                type="button"
                aria-pressed={tipoPerfil === 'responsavel'}
                onClick={() => setTipoPerfil('responsavel')}
                style={buttonStyle(tipoPerfil === 'responsavel' ? 'primary' : 'secondary')}
                className="min-h-[2.8rem] px-4 rounded-xl text-sm font-extrabold cursor-pointer"
              >
                Responsável {tipoPerfil === 'responsavel' ? '✓' : ''}
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor={`${baseId}-nova-senha`} className="text-sm font-bold block">
              Nova senha (opcional)
            </label>
            <div className="flex gap-2">
              <input
                id={`${baseId}-nova-senha`}
                type={showPass ? 'text' : 'password'}
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                autoComplete="new-password"
                placeholder="Deixe em branco para manter a atual"
                style={inputStyle()}
                className="flex-1 min-h-[2.9rem] px-3.5 rounded-xl text-sm font-semibold"
              />
              <button
                type="button"
                aria-pressed={showPass}
                onClick={() => setShowPass((v) => !v)}
                style={buttonStyle('secondary')}
                className="px-3.5 rounded-xl text-sm font-bold cursor-pointer shrink-0"
              >
                {showPass ? 'Ocultar' : 'Mostrar'}
              </button>
            </div>
          </div>

          <div className="flex flex-wrap justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              style={buttonStyle('secondary')}
              className="px-4 py-2.5 rounded-xl text-sm font-bold cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              style={buttonStyle('primary')}
              className="px-5 py-2.5 rounded-xl text-sm font-extrabold cursor-pointer"
            >
              {isSubmitting ? 'Salvando...' : 'Salvar alterações'}
            </button>
          </div>

          <div className="mt-5 pt-4 border-t border-current/15 space-y-3">
            {!showDeleteConfirm ? (
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-sm font-extrabold m-0">Excluir conta do InclusivaMente</p>
                  <p className="text-xs opacity-75 m-0">
                    Remove permanentemente sua conta e todos os perfis de alunos vinculados (LGPD).
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setShowDeleteConfirm(true);
                    setDeletePhrase('');
                    setErrorMessage('');
                  }}
                  style={buttonStyle('secondary')}
                  className="px-3.5 py-2 rounded-xl text-xs font-extrabold cursor-pointer"
                >
                  Excluir minha conta
                </button>
              </div>
            ) : (
              <div
                style={feedbackStyle('error')}
                className="p-3.5 rounded-xl space-y-3"
              >
                <p className="text-xs sm:text-sm font-bold m-0">
                  Esta ação exclui definitivamente a sua conta e todos os perfis de alunos vinculados a ela. Para confirmar, digite <strong>InclusivaMente</strong> abaixo:
                </p>
                <input
                  type="text"
                  value={deletePhrase}
                  onChange={(e) => setDeletePhrase(e.target.value)}
                  placeholder="Digite InclusivaMente"
                  aria-label="Digite InclusivaMente para confirmar a exclusão da conta"
                  style={inputStyle()}
                  className="w-full min-h-[2.75rem] px-3.5 rounded-xl text-sm font-bold"
                />
                <div className="flex flex-wrap justify-end gap-2">
                  <button
                    type="button"
                    disabled={isDeleting}
                    onClick={() => {
                      setShowDeleteConfirm(false);
                      setDeletePhrase('');
                    }}
                    style={buttonStyle('secondary')}
                    className="px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="button"
                    disabled={isDeleting || deletePhrase.trim() !== 'InclusivaMente'}
                    onClick={async () => {
                      setErrorMessage('');
                      setIsDeleting(true);
                      try {
                        await api.deleteAccount(deletePhrase.trim());
                        onDeleted?.();
                        onClose();
                      } catch (err) {
                        setErrorMessage(
                          err instanceof Error ? err.message : 'Não foi possível excluir a conta.'
                        );
                      } finally {
                        setIsDeleting(false);
                      }
                    }}
                    className="px-4 py-2 rounded-xl text-xs font-extrabold cursor-pointer bg-[#D96B6B] text-[#FAF7F2] border-2 border-[#B34A4A] disabled:opacity-45 disabled:cursor-not-allowed"
                  >
                    {isDeleting ? 'Excluindo...' : 'Confirmar exclusão definitiva'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </form>
      )}
    </ThemedModal>
  );
}
