import type React from 'react';
import { useEffect, useId, useRef } from 'react';
import { useSensory } from '../../context/SensoryContext';
import { BackIcon } from '../hud/AppIcons';
import { CartoonCrayonButton } from '../cartoon/CartoonCanvas';

interface ThemedModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  maxWidth?: 'md' | 'lg' | 'xl' | '2xl';
  children: React.ReactNode;
}

const MAX_WIDTH_CLASS: Record<NonNullable<ThemedModalProps['maxWidth']>, string> = {
  md: 'max-w-md',
  lg: 'max-w-lg',
  xl: 'max-w-xl',
  '2xl': 'max-w-4xl'
};

const FOCUSABLE_SELECTOR =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function ThemedModal({
  open,
  onClose,
  title,
  subtitle,
  maxWidth = 'lg',
  children
}: ThemedModalProps) {
  const { prefs } = useSensory();
  const titleId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  const tema = prefs.temaVisual;
  const isHighContrast = prefs.highContrast;
  const isDyslexia = prefs.openDyslexic;

  useEffect(() => {
    if (!open) return;

    const previousActive =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    dialogRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onCloseRef.current();
        return;
      }

      if (event.key === 'Tab' && dialogRef.current) {
        const focusables = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)
        ).filter((el) => el.offsetParent !== null);

        if (focusables.length === 0) {
          event.preventDefault();
          dialogRef.current.focus();
          return;
        }

        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const active = document.activeElement;

        if (event.shiftKey) {
          if (active === first || active === dialogRef.current || !dialogRef.current.contains(active)) {
            event.preventDefault();
            last.focus();
          }
        } else if (active === last || !dialogRef.current.contains(active)) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
      previousActive?.focus();
    };
  }, [open]);

  if (!open) return null;

  const widthClass = MAX_WIDTH_CLASS[maxWidth];
  const backdropBg = isHighContrast
    ? 'rgba(10, 14, 20, 0.84)'
    : tema === 'gradient-glow'
    ? 'rgba(16, 4, 36, 0.72)'
    : 'rgba(28, 34, 42, 0.56)';

  const handleBackdropClick = (event: React.MouseEvent<HTMLDivElement>) => {
    if (event.target === event.currentTarget) {
      onClose();
    }
  };

  if (isHighContrast) {
    return (
      <div
        className="fixed inset-0 z-50 flex items-end justify-center pt-12 sm:pt-16 px-0 sm:px-4"
        style={{ backgroundColor: backdropBg }}
        onClick={handleBackdropClick}
      >
        <div
          ref={dialogRef}
          tabIndex={-1}
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          className={`sheet-slide-up w-full ${widthClass} max-h-[86vh] overflow-y-auto rounded-t-[28px] rounded-b-none px-5 pt-3 pb-7 sm:px-7 sm:pt-4 sm:pb-8 space-y-5 shadow-2xl outline-none`}
          style={{
            backgroundColor: tema === 'gradient-glow' ? '#120624' : '#1B2027',
            borderTop: '3px solid #FFE838',
            borderLeft: '2.5px solid #FFE838',
            borderRight: '2.5px solid #FFE838',
            color: '#FAF7F2'
          }}
        >
          <div className="w-12 h-1.5 rounded-full mx-auto bg-[#FFE838]/65" aria-hidden="true" />
          <div className="space-y-1.5">
            <div className="flex items-start justify-between gap-4">
              <h2 id={titleId} className="text-xl sm:text-2xl font-extrabold m-0 text-[#FAF7F2]">
                {title}
              </h2>
              <button
                type="button"
                onClick={onClose}
                className="shrink-0 px-4 py-2 rounded-xl font-extrabold text-sm cursor-pointer"
                style={{
                  backgroundColor: '#FFE838',
                  color: '#120624',
                  border: '2px solid #FAF7F2'
                }}
              >
                Fechar
              </button>
            </div>
            {subtitle && <p className="text-sm m-0 text-[#D4DCE6] w-full">{subtitle}</p>}
          </div>
          <div>{children}</div>
        </div>
      </div>
    );
  }

  if (tema === 'gradient-glow') {
    return (
      <div
        className="fixed inset-0 z-50 flex items-end justify-center pt-12 sm:pt-16 px-0 sm:px-4 backdrop-blur-sm"
        style={{ backgroundColor: backdropBg }}
        onClick={handleBackdropClick}
      >
        <div
          ref={dialogRef}
          tabIndex={-1}
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          className={`sheet-slide-up glow-modal-panel !rounded-t-[28px] !rounded-b-none w-full ${widthClass} max-h-[86vh] overflow-y-auto px-5 pt-3 pb-7 sm:px-7 sm:pt-4 sm:pb-8 space-y-5 outline-none`}
        >
          <div className="w-12 h-1.5 rounded-full mx-auto bg-[#CFC2E8]/45" aria-hidden="true" />
          <div className="space-y-1.5">
            <div className="flex items-center gap-3.5">
              <button
                type="button"
                onClick={onClose}
                className="glow-back-square"
                aria-label={`Fechar ${title}`}
              >
                <BackIcon className="w-5 h-5" strokeWidth={2.4} />
              </button>
              <h2
                id={titleId}
                className={`${isDyslexia ? '' : 'font-display '}font-bold text-[1.35rem] text-[#FAF7F2] m-0 min-w-0`}
              >
                {title}
              </h2>
            </div>
            {subtitle && <p className="text-sm m-0 text-[#CFC2E8] w-full">{subtitle}</p>}
          </div>
          <div>{children}</div>
        </div>
      </div>
    );
  }

  if (tema === 'cartoon') {
    return (
      <div
        className="fixed inset-0 z-50 flex items-end justify-center pt-12 sm:pt-16 px-0 sm:px-4"
        style={{ backgroundColor: backdropBg }}
        onClick={handleBackdropClick}
      >
        <div
          ref={dialogRef}
          tabIndex={-1}
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          className={`sheet-slide-up w-full ${widthClass} max-h-[86vh] overflow-y-auto rounded-t-[28px] rounded-b-none bg-[#FFFDF7] border-t-[3px] border-x-[2.5px] border-[#3E3730] shadow-2xl text-[#2D2A26] px-5 pt-3 pb-7 sm:px-7 sm:pt-4 sm:pb-8 space-y-5 outline-none`}
        >
          <div className="w-12 h-1.5 rounded-full mx-auto bg-[#3E3730]/25" aria-hidden="true" />
          <div className="space-y-1.5">
            <div className="flex items-start justify-between gap-4">
              <h2
                id={titleId}
                className={`${isDyslexia ? 'font-extrabold ' : 'font-crayon '}text-2xl sm:text-3xl m-0 text-[#2B2723]`}
              >
                {title}
              </h2>
              <CartoonCrayonButton
                seed={889}
                variant="cream"
                onClick={onClose}
                className="!min-h-[2.6rem] !px-4 !py-1.5 shrink-0"
              >
                Fechar
              </CartoonCrayonButton>
            </div>
            {subtitle && <p className="text-base m-0 text-[#464039] w-full">{subtitle}</p>}
          </div>
          <div>{children}</div>
        </div>
      </div>
    );
  }

  if (tema === 'flat') {
    return (
      <div
        className="fixed inset-0 z-50 flex items-end justify-center pt-12 sm:pt-16 px-0 sm:px-4 backdrop-blur-[2px]"
        style={{ backgroundColor: backdropBg }}
        onClick={handleBackdropClick}
      >
        <div
          ref={dialogRef}
          tabIndex={-1}
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          className={`sheet-slide-up w-full ${widthClass} max-h-[86vh] flex flex-col overflow-hidden rounded-t-[28px] rounded-b-none bg-[#FFFDF5] border-t-2 border-x-2 border-[#E8DEC8] shadow-2xl text-[#3D2B1F] outline-none`}
        >
          <div className="scout-ribbon w-full shrink-0" aria-hidden="true" />
          <div className="overflow-y-auto px-5 pt-3 pb-7 sm:px-7 sm:pt-4 sm:pb-8 space-y-5">
            <div className="w-12 h-1.5 rounded-full mx-auto bg-[#D6CCB8]" aria-hidden="true" />
            <div className="space-y-1.5">
              <div className="flex items-start justify-between gap-4">
                <h2
                  id={titleId}
                  className={`${isDyslexia ? '' : 'font-display '}font-bold text-xl sm:text-2xl m-0 text-[#3D2B1F]`}
                >
                  {title}
                </h2>
                <button
                  type="button"
                  onClick={onClose}
                  className="btn-toy btn-sand !min-h-[2.6rem] !px-4 !py-1.5 text-sm shrink-0"
                >
                  Fechar
                </button>
              </div>
              {subtitle && <p className="text-sm m-0 text-[#6B5647] w-full">{subtitle}</p>}
            </div>
            <div>{children}</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center pt-12 sm:pt-16 px-0 sm:px-4 backdrop-blur-[2px]"
      style={{ backgroundColor: backdropBg }}
      onClick={handleBackdropClick}
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={`sheet-slide-up card-tactile !rounded-t-[28px] !rounded-b-none w-full ${widthClass} max-h-[86vh] overflow-y-auto px-5 pt-3 pb-7 sm:px-7 sm:pt-4 sm:pb-8 space-y-5 text-ink outline-none`}
        style={{ backgroundColor: 'var(--bg-card)' }}
      >
        <div className="w-12 h-1.5 rounded-full mx-auto bg-soft-border" aria-hidden="true" />
        <div className="space-y-1.5">
          <div className="flex items-start justify-between gap-4">
            <h2 id={titleId} className="text-xl sm:text-2xl font-extrabold m-0">
              {title}
            </h2>
            <button
              type="button"
              onClick={onClose}
              className="btn-pill bg-cream text-ink border-soft-border !min-h-[2.5rem] !px-4 !py-1.5 text-sm shrink-0"
            >
              Fechar
            </button>
          </div>
          {subtitle && <p className="text-sm text-ink-muted m-0 w-full">{subtitle}</p>}
        </div>
        <div>{children}</div>
      </div>
    </div>
  );
}
