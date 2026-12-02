import { useSensory } from '../../context/SensoryContext';
import { playToggleSound } from '../../lib/uiSounds';

interface SwitchToggleProps {
  checked: boolean;
  onChange: (next: boolean) => void;
  disabled?: boolean;
  ariaLabel?: string;
  ariaLabelledBy?: string;
  id?: string;
}

export function SwitchToggle({
  checked,
  onChange,
  disabled = false,
  ariaLabel,
  ariaLabelledBy,
  id
}: SwitchToggleProps) {
  const { prefs } = useSensory();
  const tema = prefs.temaVisual;
  const isHighContrast = prefs.highContrast;

  let trackBg = checked ? '#39A96B' : '#C9BEB0';
  let trackShadow = 'inset 0 1px 2px rgba(45, 49, 56, 0.16)';
  let knobBg = '#FAF7F2';

  if (isHighContrast) {
    trackBg = checked ? '#FFE838' : tema === 'gradient-glow' ? '#1F0B3D' : '#242A33';
    trackShadow = checked ? 'inset 0 0 0 2px #FAF7F2' : 'inset 0 0 0 2px #FFE838';
    knobBg = checked ? '#120624' : '#FAF7F2';
  } else if (tema === 'gradient-glow') {
    trackBg = checked ? '#47C978' : 'rgba(255, 255, 255, 0.2)';
    trackShadow = 'none';
    knobBg = '#FAF7F2';
  } else if (tema === 'flat') {
    trackBg = checked ? '#39A96B' : '#D6CCB8';
    trackShadow = checked
      ? 'inset 0 2px 0 rgba(36, 120, 74, 0.28)'
      : 'inset 0 2px 0 rgba(61, 43, 31, 0.14)';
    knobBg = '#FFFDF5';
  } else if (tema === 'cartoon') {
    trackBg = checked ? '#47C978' : '#DDD2C0';
    trackShadow = checked ? 'inset 0 0 0 2px #2E7A26' : 'inset 0 0 0 2px #3E3730';
    knobBg = '#FFFDF8';
  }

  return (
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      aria-labelledby={ariaLabelledBy}
      disabled={disabled}
      data-on={checked ? 'true' : 'false'}
      onClick={() => {
        if (!disabled) {
          playToggleSound(!checked);
          onChange(!checked);
        }
      }}
      style={{
        width: '54px',
        height: '30px',
        backgroundColor: trackBg,
        boxShadow: trackShadow
      }}
      className="relative inline-flex items-center rounded-full border-0 p-0 shrink-0 cursor-pointer transition-colors duration-150 disabled:opacity-50 disabled:cursor-not-allowed"
    >
      <span
        aria-hidden="true"
        style={{
          width: '22px',
          height: '22px',
          top: '4px',
          left: '4px',
          backgroundColor: knobBg,
          transform: checked ? 'translateX(24px)' : 'translateX(0px)'
        }}
        className="absolute rounded-full shadow-sm transition-transform duration-150 pointer-events-none"
      />
    </button>
  );
}
