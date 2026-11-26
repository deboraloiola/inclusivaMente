import React from 'react';
import type { AVATAR_IDS } from '@inclusivamente/shared';

type AvatarId = (typeof AVATAR_IDS)[number];

interface AvatarBadgeProps {
  avatarId: AvatarId;
  size?: number;
}

const BG_BY_AVATAR: Record<AvatarId, string> = {
  coruja: '#80CFF3',
  raposa: '#F6AD49',
  tartaruga: '#B0DDC1',
  panda: '#EAE4DA',
  coelho: '#F2B8C6'
};

export function AvatarBadge({ avatarId, size = 38 }: AvatarBadgeProps) {
  return (
    <span
      className="inline-flex items-center justify-center rounded-full border-2 border-ink/80 shrink-0"
      style={{
        width: `${size}px`,
        height: `${size}px`,
        backgroundColor: BG_BY_AVATAR[avatarId]
      }}
      aria-hidden="true"
    >
      <svg width={Math.round(size * 0.68)} height={Math.round(size * 0.68)} viewBox="0 0 32 32" fill="none">
        {avatarId === 'coruja' && (
          <>
            <circle cx="16" cy="17" r="10" fill="#6D5438" />
            <circle cx="12" cy="15" r="3.5" fill="#FAF7F2" />
            <circle cx="20" cy="15" r="3.5" fill="#FAF7F2" />
            <circle cx="12" cy="15" r="1.4" fill="#2D3138" />
            <circle cx="20" cy="15" r="1.4" fill="#2D3138" />
            <polygon points="16,18 13.5,21 18.5,21" fill="#F6AD49" />
          </>
        )}
        {avatarId === 'raposa' && (
          <>
            <polygon points="6,8 12,14 7,17" fill="#D97226" />
            <polygon points="26,8 20,14 25,17" fill="#D97226" />
            <circle cx="16" cy="18" r="9" fill="#E88B38" />
            <circle cx="13" cy="16" r="1.6" fill="#2D3138" />
            <circle cx="19" cy="16" r="1.6" fill="#2D3138" />
            <circle cx="16" cy="21" r="1.8" fill="#2D3138" />
          </>
        )}
        {avatarId === 'tartaruga' && (
          <>
            <circle cx="16" cy="18" r="9" fill="#4E9E6E" />
            <circle cx="13" cy="16" r="1.6" fill="#2D3138" />
            <circle cx="19" cy="16" r="1.6" fill="#2D3138" />
            <path d="M13 21 Q16 23 19 21" stroke="#2D3138" strokeWidth="1.8" strokeLinecap="round" />
          </>
        )}
        {avatarId === 'panda' && (
          <>
            <circle cx="9" cy="10" r="3.5" fill="#2D3138" />
            <circle cx="23" cy="10" r="3.5" fill="#2D3138" />
            <circle cx="16" cy="17" r="9.5" fill="#FAF7F2" />
            <ellipse cx="12.5" cy="16" rx="2.5" ry="3" fill="#2D3138" />
            <ellipse cx="19.5" cy="16" rx="2.5" ry="3" fill="#2D3138" />
            <circle cx="12.5" cy="15.5" r="0.9" fill="#FAF7F2" />
            <circle cx="19.5" cy="15.5" r="0.9" fill="#FAF7F2" />
            <ellipse cx="16" cy="20" rx="2" ry="1.3" fill="#2D3138" />
          </>
        )}
        {avatarId === 'coelho' && (
          <>
            <ellipse cx="12" cy="9" rx="2.5" ry="6" fill="#FAF7F2" />
            <ellipse cx="20" cy="9" rx="2.5" ry="6" fill="#FAF7F2" />
            <circle cx="16" cy="19" r="8.5" fill="#FAF7F2" />
            <circle cx="13" cy="18" r="1.5" fill="#2D3138" />
            <circle cx="19" cy="18" r="1.5" fill="#2D3138" />
            <circle cx="16" cy="21" r="1.5" fill="#D58B9D" />
          </>
        )}
      </svg>
    </span>
  );
}
