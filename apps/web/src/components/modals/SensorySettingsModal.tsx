import { SensorySwitchesList } from '../settings/SensorySwitchesList';
import { ThemedModal } from './ThemedModal';

interface SensorySettingsModalProps {
  open: boolean;
  onClose: () => void;
}

export function SensorySettingsModal({ open, onClose }: SensorySettingsModalProps) {
  return (
    <ThemedModal open={open} onClose={onClose} title="Configurações" maxWidth="md">
      <SensorySwitchesList />
    </ThemedModal>
  );
}
