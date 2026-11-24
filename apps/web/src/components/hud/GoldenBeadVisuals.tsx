import React from 'react';

export function UnidadeBlock() {
  return (
    <svg width="36" height="36" viewBox="0 0 36 36" fill="none" aria-hidden="true">
      <polygon points="8,14 22,14 22,28 8,28" fill="#F2B84B" stroke="#4D3612" strokeWidth="1.8" strokeLinejoin="round" />
      <polygon points="8,14 14,8 28,8 22,14" fill="#FAD475" stroke="#4D3612" strokeWidth="1.8" strokeLinejoin="round" />
      <polygon points="22,14 28,8 28,22 22,28" fill="#D9982E" stroke="#4D3612" strokeWidth="1.8" strokeLinejoin="round" />
    </svg>
  );
}

export function DezenaRod() {
  return (
    <svg
      width="38"
      height="138"
      viewBox="0 0 38 138"
      fill="none"
      aria-hidden="true"
      className="-mt-16 -rotate-6 drop-shadow-sm"
    >
      <polygon points="8,10 16,4 28,4 20,10" fill="#FAD475" stroke="#4D3612" strokeWidth="1.5" strokeLinejoin="round" />
      <polygon points="20,10 28,4 28,124 20,130" fill="#D9982E" stroke="#4D3612" strokeWidth="1.5" strokeLinejoin="round" />
      <rect x="8" y="10" width="12" height="120" fill="#F2B84B" stroke="#4D3612" strokeWidth="1.5" />
      {Array.from({ length: 9 }).map((_, idx) => {
        const y = 10 + (idx + 1) * 12;
        return (
          <g key={idx}>
            <line x1="8" y1={y} x2="20" y2={y} stroke="#4D3612" strokeWidth="1.2" />
            <line x1="20" y1={y} x2="28" y2={y - 6} stroke="#4D3612" strokeWidth="1.2" />
          </g>
        );
      })}
    </svg>
  );
}

export function CentenaPlate() {
  return (
    <svg width="86" height="82" viewBox="0 0 86 82" fill="none" aria-hidden="true">
      <polygon points="8,12 16,6 76,6 68,12" fill="#FAD475" stroke="#4D3612" strokeWidth="1.5" strokeLinejoin="round" />
      <polygon points="68,12 76,6 76,66 68,72" fill="#D9982E" stroke="#4D3612" strokeWidth="1.5" strokeLinejoin="round" />
      <rect x="8" y="12" width="60" height="60" fill="#F2B84B" stroke="#4D3612" strokeWidth="1.5" />
      {Array.from({ length: 9 }).map((_, idx) => {
        const offset = (idx + 1) * 6;
        return (
          <g key={idx}>
            <line x1={8 + offset} y1="12" x2={8 + offset} y2="72" stroke="#4D3612" strokeWidth="1" />
            <line x1="8" y1={12 + offset} x2="68" y2={12 + offset} stroke="#4D3612" strokeWidth="1" />
          </g>
        );
      })}
    </svg>
  );
}

export function MilharCube() {
  return (
    <svg width="92" height="86" viewBox="0 0 92 86" fill="none" aria-hidden="true">
      <polygon points="8,24 28,8 82,8 62,24" fill="#FAD475" stroke="#4D3612" strokeWidth="1.5" strokeLinejoin="round" />
      <polygon points="62,24 82,8 82,62 62,78" fill="#D9982E" stroke="#4D3612" strokeWidth="1.5" strokeLinejoin="round" />
      <rect x="8" y="24" width="54" height="54" fill="#F2B84B" stroke="#4D3612" strokeWidth="1.5" />
      {Array.from({ length: 9 }).map((_, idx) => {
        const offset = (idx + 1) * 5.4;
        const depth = (idx + 1) * 2;
        return (
          <g key={idx}>
            <line x1={8 + offset} y1="24" x2={8 + offset} y2="78" stroke="#4D3612" strokeWidth="0.85" />
            <line x1="8" y1={24 + offset} x2="62" y2={24 + offset} stroke="#4D3612" strokeWidth="0.85" />
            <line x1={8 + depth} y1={24 - depth * 0.8} x2={62 + depth} y2={24 - depth * 0.8} stroke="#4D3612" strokeWidth="0.8" />
            <line x1={62 + depth} y1={24 - depth * 0.8} x2={62 + depth} y2={78 - depth * 0.8} stroke="#4D3612" strokeWidth="0.8" />
          </g>
        );
      })}
    </svg>
  );
}
