import { useSensory } from '../../context/SensoryContext';
import { ThemeSelector } from '../settings/ThemeSelector';
import { ThemedModal } from './ThemedModal';

interface ThemeModalProps {
  open: boolean;
  onClose: () => void;
}

export function ThemeModal({ open, onClose }: ThemeModalProps) {
  const { prefs, updatePrefs } = useSensory();

  return (
    <ThemedModal
      open={open}
      onClose={onClose}
      title="Estilo visual do aplicativo"
      maxWidth="2xl"
    >
      <ThemeSelector
        value={prefs.temaVisual}
        onChange={(temaVisual) => updatePrefs({ temaVisual })}
      />
    </ThemedModal>
  );
}
