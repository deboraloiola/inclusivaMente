import React from 'react';
import type { PerfilAlunoDTO } from '@inclusivamente/shared';
import { useSensory } from '../../context/SensoryContext';
import { AvatarBadge } from '../hud/AvatarBadge';
import { CheckIcon } from '../hud/AppIcons';
import { CartoonCrayonButton } from '../cartoon/CartoonCanvas';
import { ThemedModal } from './ThemedModal';

interface ProfileSwitcherModalProps {
  open: boolean;
  onClose: () => void;
  alunos: PerfilAlunoDTO[];
  activeAlunoId: string | null;
  onSelectAluno: (aluno: PerfilAlunoDTO) => void;
  onCreateNew: () => void;
}

export function ProfileSwitcherModal({
  open,
  onClose,
  alunos,
  activeAlunoId,
  onSelectAluno,
  onCreateNew
}: ProfileSwitcherModalProps) {
  const { prefs } = useSensory();
  const tema = prefs.temaVisual;
  const isHighContrast = prefs.highContrast;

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

  return (
    <ThemedModal
      open={open}
      onClose={onClose}
      title="Trocar perfil"
      subtitle="Escolha quem vai explorar as trilhas agora."
      maxWidth="lg"
    >
      <div className="space-y-5">
        {alunos.length === 0 ? (
          <p className="text-sm m-0" style={{ color: getMutedColor() }}>
            Nenhum perfil cadastrado ainda.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {alunos.map((item) => {
              const isActive = item.id === activeAlunoId;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => {
                    onSelectAluno(item);
                    onClose();
                  }}
                  style={getCardStyle(isActive)}
                  className="p-4 rounded-2xl text-left flex items-center gap-3.5 cursor-pointer transition-transform duration-150 hover:-translate-y-0.5"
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
