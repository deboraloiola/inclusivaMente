import React, { useEffect, useState } from 'react';
import {
  AVATAR_IDS,
  FAIXAS_ETARIAS,
  type PerfilAlunoDTO
} from '@inclusivamente/shared';
import { useSensory } from '../../context/SensoryContext';
import { api } from '../../lib/api';
import { getLocalAlunos, saveLocalAluno } from '../../lib/session';
import { AvatarBadge } from '../hud/AvatarBadge';
import { CheckIcon } from '../hud/AppIcons';
import { CartoonCrayonButton } from '../cartoon/CartoonCanvas';
import { ThemedModal } from './ThemedModal';

const LOCAL_ALUNOS_KEY = 'inclusivamente_local_alunos';

const AVATAR_LABELS: Record<(typeof AVATAR_IDS)[number], string> = {
  coruja: 'Coruja',
  raposa: 'Raposa',
  tartaruga: 'Tartaruga',
  panda: 'Panda',
  coelho: 'Coelho'
};

interface ProfileSwitcherModalProps {
  open: boolean;
  onClose: () => void;
  alunos: PerfilAlunoDTO[];
  activeAlunoId: string | null;
  onSelectAluno: (aluno: PerfilAlunoDTO) => void;
  onCreateNew: () => void;
  onUpdateAluno?: (updated: PerfilAlunoDTO) => void;
  onDeleteAluno?: (alunoId: string) => void;
}

function removeLocalAlunoById(alunoId: string) {
  if (typeof window === 'undefined') return;
  const remaining = getLocalAlunos().filter((item) => item.id !== alunoId);
  localStorage.setItem(LOCAL_ALUNOS_KEY, JSON.stringify(remaining));
}

export function ProfileSwitcherModal({
  open,
  onClose,
  alunos,
  activeAlunoId,
  onSelectAluno,
  onCreateNew,
  onUpdateAluno,
  onDeleteAluno
}: ProfileSwitcherModalProps) {
  const { prefs } = useSensory();
  const tema = prefs.temaVisual;
  const isHighContrast = prefs.highContrast;

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editNome, setEditNome] = useState('');
  const [editFaixa, setEditFaixa] = useState<(typeof FAIXAS_ETARIAS)[number]>('6-7');
  const [editAvatar, setEditAvatar] = useState<(typeof AVATAR_IDS)[number]>('coruja');
  const [confirmDeleteAluno, setConfirmDeleteAluno] = useState<PerfilAlunoDTO | null>(null);
  const [feedback, setFeedback] = useState('');
  const [isBusy, setIsBusy] = useState(false);

  useEffect(() => {
    if (!open) {
      setEditingId(null);
      setConfirmDeleteAluno(null);
      setFeedback('');
      setIsBusy(false);
    }
  }, [open]);

  const getCardStyle = (isActive: boolean): React.CSSProperties => {
    if (isHighContrast) {
      return {
        backgroundColor: isActive ? '#244C3D' : '#242A33',
        border: `2px solid ${isActive ? '#FFE838' : '#7E8B9E'}`,
        color: '#FAF7F2'
      };
    }
    if (tema === 'gradient-glow') {
      return {
        backgroundColor: isActive ? 'rgba(71, 201, 120, 0.2)' : 'rgba(255, 255, 255, 0.08)',
        border: `2px solid ${isActive ? '#47C978' : 'rgba(207, 194, 232, 0.24)'}`,
        color: '#FAF7F2'
      };
    }
    if (tema === 'flat') {
      return {
        backgroundColor: isActive ? '#DFF5E8' : '#F4EDE0',
        border: 'none',
        boxShadow: isActive ? '0 5px 0 #89C9A5' : '0 5px 0 #DDD2BE',
        color: '#3D2B1F'
      };
    }
    if (tema === 'cartoon') {
      return {
        backgroundColor: isActive ? '#DDF2D8' : '#F8EFE0',
        border: `2px solid ${isActive ? '#2E7A26' : '#3E3730'}`,
        color: '#2D2A26'
      };
    }
    return {
      backgroundColor: isActive ? '#DDF0E4' : '#FAF7F2',
      border: `2px solid ${isActive ? '#218358' : '#C9BEB0'}`,
      borderBottomWidth: '4px',
      color: '#2D3138'
    };
  };

  const getMutedColor = () => {
    if (isHighContrast) return '#D4DCE6';
    if (tema === 'gradient-glow') return '#CFC2E8';
    if (tema === 'flat') return '#6B5647';
    if (tema === 'cartoon') return '#464039';
    return '#525B66';
  };

  const getBadgeStyle = (): React.CSSProperties => {
    if (isHighContrast) {
      return { backgroundColor: '#FFE838', color: '#120624' };
    }
    if (tema === 'gradient-glow') {
      return { backgroundColor: '#47C978', color: '#140529' };
    }
    if (tema === 'flat') {
      return { backgroundColor: '#39A96B', color: '#FFFDF5' };
    }
    if (tema === 'cartoon') {
      return { backgroundColor: '#7AD46B', color: '#1F3B1B' };
    }
    return { backgroundColor: '#218358', color: '#FAF7F2' };
  };

  const getActionButtonStyle = (tone: 'neutral' | 'primary' | 'caution'): React.CSSProperties => {
    if (isHighContrast) {
      if (tone === 'primary') {
        return { backgroundColor: '#FFE838', color: '#120624', border: '1.5px solid #FAF7F2' };
      }
      if (tone === 'caution') {
        return { backgroundColor: '#3A2A2D', color: '#FFE838', border: '1.5px solid #FFE838' };
      }
      return { backgroundColor: '#1B2027', color: '#FAF7F2', border: '1.5px solid #7E8B9E' };
    }
    if (tema === 'gradient-glow') {
      if (tone === 'primary') {
        return { backgroundColor: '#47C978', color: '#140529', border: '1px solid #47C978' };
      }
      if (tone === 'caution') {
        return {
          backgroundColor: 'rgba(244, 162, 138, 0.2)',
          color: '#FAF7F2',
          border: '1px solid rgba(244, 162, 138, 0.5)'
        };
      }
      return {
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
        color: '#FAF7F2',
        border: '1px solid rgba(207, 194, 232, 0.28)'
      };
    }
    if (tone === 'primary') {
      return { backgroundColor: '#C8ECD8', color: '#1F3A2B', border: '1.5px solid #72B790' };
    }
    if (tone === 'caution') {
      return { backgroundColor: '#F7E3DE', color: '#4A2C27', border: '1.5px solid #D8A79C' };
    }
    return { backgroundColor: '#F3ECE0', color: '#2D3138', border: '1.5px solid #C9BEB0' };
  };

  const getInputStyle = (): React.CSSProperties => {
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

  function startEdit(aluno: PerfilAlunoDTO) {
    setConfirmDeleteAluno(null);
    setFeedback('');
    setEditingId(aluno.id);
    setEditNome(aluno.nomeApelido);
    setEditFaixa(aluno.faixaEtaria);
    setEditAvatar(aluno.avatarId);
  }

  async function handleSaveEdit(aluno: PerfilAlunoDTO) {
    const trimmed = editNome.trim();
    if (trimmed.length < 2) {
      setFeedback('Informe um nome ou apelido com pelo menos 2 letras.');
      return;
    }

    setIsBusy(true);
    setFeedback('');
    const fallbackUpdated: PerfilAlunoDTO = {
      ...aluno,
      nomeApelido: trimmed,
      faixaEtaria: editFaixa,
      avatarId: editAvatar
    };

    try {
      if (aluno.id.startsWith('local-')) {
        saveLocalAluno(fallbackUpdated);
        onUpdateAluno?.(fallbackUpdated);
      } else {
        const res = await api.updateAluno(aluno.id, {
          nomeApelido: trimmed,
          faixaEtaria: editFaixa,
          avatarId: editAvatar
        });
        onUpdateAluno?.(res.aluno);
      }
      setEditingId(null);
    } catch {
      saveLocalAluno(fallbackUpdated);
      onUpdateAluno?.(fallbackUpdated);
      setEditingId(null);
    } finally {
      setIsBusy(false);
    }
  }

  async function handleConfirmDelete(aluno: PerfilAlunoDTO) {
    setIsBusy(true);
    setFeedback('');
    try {
      if (!aluno.id.startsWith('local-')) {
        await api.deleteAluno(aluno.id).catch(() => {});
      }
      removeLocalAlunoById(aluno.id);
      onDeleteAluno?.(aluno.id);
      setConfirmDeleteAluno(null);
    } finally {
      setIsBusy(false);
    }
  }

  return (
    <ThemedModal
      open={open}
      onClose={onClose}
      title="Trocar perfil"
      subtitle="Escolha quem vai explorar as trilhas agora."
      maxWidth="lg"
    >
      <div className="space-y-5">
        {feedback && (
          <div
            role="status"
            aria-live="polite"
            style={getActionButtonStyle('caution')}
            className="px-4 py-2.5 rounded-xl text-sm font-bold"
          >
            {feedback}
          </div>
        )}

        {confirmDeleteAluno && (
          <div
            role="alertdialog"
            aria-labelledby="confirm-delete-aluno-title"
            style={getCardStyle(false)}
            className="p-4 rounded-2xl space-y-3"
          >
            <div id="confirm-delete-aluno-title" className="font-extrabold text-base">
              Excluir perfil e todos os dados vinculados?
            </div>
            <p className="text-sm m-0" style={{ color: getMutedColor() }}>
              O perfil de <strong>{confirmDeleteAluno.nomeApelido}</strong>, seu progresso nas
              trilhas e suas preferências sensoriais serão removidos conforme a LGPD.
            </p>
            <div className="flex flex-wrap justify-end gap-2 pt-1">
              <button
                type="button"
                disabled={isBusy}
                onClick={() => setConfirmDeleteAluno(null)}
                style={getActionButtonStyle('neutral')}
                className="px-3.5 py-2 rounded-xl font-bold text-sm cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={isBusy}
                onClick={() => void handleConfirmDelete(confirmDeleteAluno)}
                style={getActionButtonStyle('caution')}
                className="px-3.5 py-2 rounded-xl font-extrabold text-sm cursor-pointer"
              >
                {isBusy ? 'Excluindo...' : 'Confirmar exclusão'}
              </button>
            </div>
          </div>
        )}

        {alunos.length === 0 ? (
          <p className="text-sm m-0" style={{ color: getMutedColor() }}>
            Nenhum perfil cadastrado ainda.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-3.5">
            {alunos.map((item) => {
              const isActive = item.id === activeAlunoId;
              const isEditing = editingId === item.id;

              if (isEditing) {
                return (
                  <div
                    key={item.id}
                    style={getCardStyle(isActive)}
                    className="p-4 rounded-2xl space-y-3.5"
                  >
                    <div className="font-extrabold text-base">Editar perfil</div>

                    <label className="block space-y-1">
                      <span className="text-xs font-bold block">Nome ou apelido</span>
                      <input
                        type="text"
                        value={editNome}
                        onChange={(e) => setEditNome(e.target.value)}
                        style={getInputStyle()}
                        className="w-full min-h-[2.75rem] px-3 rounded-xl text-sm font-bold"
                      />
                    </label>

                    <div className="space-y-1">
                      <span className="text-xs font-bold block">Faixa etária</span>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        {FAIXAS_ETARIAS.map((faixa) => {
                          const selected = editFaixa === faixa;
                          return (
                            <button
                              key={faixa}
                              type="button"
                              aria-pressed={selected}
                              onClick={() => setEditFaixa(faixa)}
                              style={getActionButtonStyle(selected ? 'primary' : 'neutral')}
                              className="px-2.5 py-2 rounded-xl text-xs font-extrabold cursor-pointer"
                            >
                              {faixa} anos
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="space-y-1">
                      <span className="text-xs font-bold block">Companheiro</span>
                      <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                        {AVATAR_IDS.map((id) => {
                          const selected = editAvatar === id;
                          return (
                            <button
                              key={id}
                              type="button"
                              aria-pressed={selected}
                              onClick={() => setEditAvatar(id)}
                              style={getActionButtonStyle(selected ? 'primary' : 'neutral')}
                              className="p-2 rounded-xl flex flex-col items-center gap-1 text-xs font-bold cursor-pointer"
                            >
                              <AvatarBadge avatarId={id} size={32} />
                              <span>{AVATAR_LABELS[id]}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="flex flex-wrap justify-end gap-2 pt-1">
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => {
                          setEditingId(null);
                          setFeedback('');
                        }}
                        style={getActionButtonStyle('neutral')}
                        className="px-3.5 py-2 rounded-xl text-sm font-bold cursor-pointer"
                      >
                        Cancelar
                      </button>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => void handleSaveEdit(item)}
                        style={getActionButtonStyle('primary')}
                        className="px-4 py-2 rounded-xl text-sm font-extrabold cursor-pointer"
                      >
                        {isBusy ? 'Salvando...' : 'Salvar alterações'}
                      </button>
                    </div>
                  </div>
                );
              }

              return (
                <div
                  key={item.id}
                  style={getCardStyle(isActive)}
                  className="p-3.5 rounded-2xl flex flex-wrap items-center justify-between gap-3"
                >
                  <button
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => {
                      onSelectAluno(item);
                      onClose();
                    }}
                    className="flex-1 min-w-[12rem] text-left flex items-center gap-3.5 cursor-pointer bg-transparent border-0 p-0 text-inherit"
                  >
                    <AvatarBadge avatarId={item.avatarId} size={48} />
                    <div className="min-w-0 flex-1">
                      <div className="font-extrabold text-base truncate">{item.nomeApelido}</div>
                      <div className="text-sm" style={{ color: getMutedColor() }}>
                        {item.faixaEtaria} anos
                      </div>
                    </div>
                    {isActive && (
                      <span
                        style={getBadgeStyle()}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-extrabold shrink-0"
                      >
                        <CheckIcon className="w-3.5 h-3.5" />
                        <span>Ativo</span>
                      </span>
                    )}
                  </button>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => startEdit(item)}
                      style={getActionButtonStyle('neutral')}
                      className="px-3 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer"
                      aria-label={`Editar perfil ${item.nomeApelido}`}
                    >
                      Editar
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(null);
                        setFeedback('');
                        setConfirmDeleteAluno(item);
                      }}
                      style={getActionButtonStyle('caution')}
                      className="px-3 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer"
                      aria-label={`Excluir perfil ${item.nomeApelido}`}
                    >
                      Excluir
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <div className="flex justify-end pt-1">
          {isHighContrast ? (
            <button
              type="button"
              onClick={() => {
                onClose();
                onCreateNew();
              }}
              className="px-4 py-2.5 rounded-xl font-extrabold text-sm cursor-pointer"
              style={{
                backgroundColor: '#242A33',
                color: '#FFE838',
                border: '2px solid #FFE838'
              }}
            >
              + Cadastrar nova criança
            </button>
          ) : tema === 'cartoon' ? (
            <CartoonCrayonButton
              seed={912}
              variant="green"
              onClick={() => {
                onClose();
                onCreateNew();
              }}
            >
              + Cadastrar nova criança
            </CartoonCrayonButton>
          ) : tema === 'flat' ? (
            <button
              type="button"
              onClick={() => {
                onClose();
                onCreateNew();
              }}
              className="btn-toy btn-mint"
            >
              + Cadastrar nova criança
            </button>
          ) : tema === 'gradient-glow' ? (
            <button
              type="button"
              onClick={() => {
                onClose();
                onCreateNew();
              }}
              className="glow-top-btn"
            >
              + Cadastrar nova criança
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                onClose();
                onCreateNew();
              }}
              className="btn-pill bg-cream text-ink border-soft-border"
            >
              + Cadastrar nova criança
            </button>
          )}
        </div>
      </div>
    </ThemedModal>
  );
}
