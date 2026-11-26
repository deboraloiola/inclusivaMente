import React from 'react';

interface MontessoriNumberBlockProps {
  value: number;
  size?: 'sm' | 'md';
}

const BLOCK_COLORS: Record<number, { bg: string; border: string }> = {
  1: { bg: '#F2B8C6', border: '#D58B9D' },
  2: { bg: '#80CFF3', border: '#53B0DC' },
  3: { bg: '#B0DDC1', border: '#82BE99' },
  4: { bg: '#F5E07E', border: '#D3BA48' },
  5: { bg: '#B49CE6', border: '#8D72C8' },
  6: { bg: '#F6AD49', border: '#D98B26' }
};

export function MontessoriNumberBlock({ value, size = 'md' }: MontessoriNumberBlockProps) {
  const palette = BLOCK_COLORS[((value - 1) % 6) + 1] ?? { bg: '#80CFF3', border: '#53B0DC' };
  const dims = size === 'sm' ? 'w-12 h-12 text-xl' : 'w-14 h-14 text-2xl';

  return (
    <span
      className={`${dims} rounded-xl border-2 border-b-4 inline-flex items-center justify-center font-extrabold text-ink select-none shadow-sm`}
      style={{
        backgroundColor: palette.bg,
        borderColor: palette.border
      }}
    >
      {value}
    </span>
  );
}
