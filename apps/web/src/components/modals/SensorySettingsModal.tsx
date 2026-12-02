import { useEffect, useState } from 'react';
import {
  canPromptPwaInstall,
  isStandalonePwa,
  triggerPwaInstall
} from '../../lib/pwaInstall';
import { isIosDevice } from '../../lib/xrSupport';
import { SensorySwitchesList } from '../settings/SensorySwitchesList';
import { ThemedModal } from './ThemedModal';

interface SensorySettingsModalProps {
  open: boolean;
  onClose: () => void;
}

export function SensorySettingsModal({ open, onClose }: SensorySettingsModalProps) {
  const [canInstall, setCanInstall] = useState(() => canPromptPwaInstall());
  const [showIosInstallTip, setShowIosInstallTip] = useState(
    () => isIosDevice() && !isStandalonePwa()
  );

  useEffect(() => {
    const syncState = () => {
      setCanInstall(canPromptPwaInstall());
      setShowIosInstallTip(isIosDevice() && !isStandalonePwa());
    };
    syncState();
    window.addEventListener('inclusivamente:pwa-install-ready', syncState);
    window.addEventListener('inclusivamente:pwa-installed', syncState);
    return () => {
      window.removeEventListener('inclusivamente:pwa-install-ready', syncState);
      window.removeEventListener('inclusivamente:pwa-installed', syncState);
    };
  }, [open]);

  return (
    <ThemedModal open={open} onClose={onClose} title="Configurações" maxWidth="md">
      <div className="space-y-4">
        <SensorySwitchesList />

        {canInstall && (
          <div className="pt-2 border-t border-soft-border/60">
            <button
              type="button"
              onClick={() => {
                void triggerPwaInstall();
              }}
              className="btn-pill w-full bg-mint-active text-ink border-mint-active-b font-extrabold"
            >
              Instalar aplicativo no dispositivo
            </button>
          </div>
        )}

        {!canInstall && showIosInstallTip && (
          <div className="pt-2 border-t border-soft-border/60 text-xs sm:text-sm font-semibold text-ink-muted">
            Para instalar no iOS, abra no Safari, toque em Compartilhar e depois em Adicionar à Tela de Início.
          </div>
        )}
      </div>
    </ThemedModal>
  );
}
