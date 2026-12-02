import React from 'react';

interface IconProps {
  className?: string;
  strokeWidth?: number;
}

const baseProps = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2.25,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true as const
};

export function BackIcon({ className = 'w-4 h-4 shrink-0', strokeWidth }: IconProps) {
  return (
    <svg {...baseProps} strokeWidth={strokeWidth ?? baseProps.strokeWidth} className={className}>
      <path d="M19 12H5" />
      <path d="m12 19-7-7 7-7" />
    </svg>
  );
}

export function ForwardIcon({ className = 'w-4 h-4 shrink-0', strokeWidth }: IconProps) {
  return (
    <svg {...baseProps} strokeWidth={strokeWidth ?? baseProps.strokeWidth} className={className}>
      <path d="M5 12h14" />
      <path d="m12 5 7 7-7 7" />
    </svg>
  );
}

export function CheckIcon({ className = 'w-4 h-4 shrink-0', strokeWidth }: IconProps) {
  return (
    <svg {...baseProps} strokeWidth={strokeWidth ?? baseProps.strokeWidth} className={className}>
      <path d="M20 6 9 17l-5-5" />
    </svg>
  );
}

export function SettingsIcon({ className = 'w-4 h-4 shrink-0' }: IconProps) {
  return (
    <svg {...baseProps} className={className}>
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.01a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51h.01a1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.01a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z" />
    </svg>
  );
}

export function UserSwitchIcon({ className = 'w-4 h-4 shrink-0' }: IconProps) {
  return (
    <svg {...baseProps} className={className}>
      <circle cx="9" cy="8" r="3.5" />
      <path d="M3 19c0-3 2.7-5 6-5s6 2 6 5" />
      <path d="M16 11h5" />
      <path d="m18.5 8.5 2.5 2.5-2.5 2.5" />
    </svg>
  );
}

export function ShieldIcon({ className = 'w-4 h-4 shrink-0' }: IconProps) {
  return (
    <svg {...baseProps} className={className}>
      <path d="M12 3 5 6v6c0 4.5 3 7.8 7 9 4-1.2 7-4.5 7-9V6l-7-3Z" />
    </svg>
  );
}

export function VolumeIcon({ className = 'w-4 h-4 shrink-0' }: IconProps) {
  return (
    <svg {...baseProps} className={className}>
      <path d="M11 5 6 9H3v6h3l5 4V5Z" />
      <path d="M15.5 8.5a5 5 0 0 1 0 7" />
      <path d="M18.5 6a8.5 8.5 0 0 1 0 12" />
    </svg>
  );
}

export function VolumeMuteIcon({ className = 'w-4 h-4 shrink-0' }: IconProps) {
  return (
    <svg {...baseProps} className={className}>
      <path d="M11 5 6 9H3v6h3l5 4V5Z" />
      <path d="m22 9-6 6" />
      <path d="m16 9 6 6" />
    </svg>
  );
}

export function DownloadIcon({ className = 'w-4 h-4 shrink-0' }: IconProps) {
  return (
    <svg {...baseProps} className={className}>
      <path d="M12 3v12" />
      <path d="m7 10 5 5 5-5" />
      <path d="M5 20h14" />
    </svg>
  );
}

export function EyeIcon({ className = 'w-4 h-4 shrink-0' }: IconProps) {
  return (
    <svg {...baseProps} className={className}>
      <path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6Z" />
      <circle cx="12" cy="12" r="2.5" />
    </svg>
  );
}

export function RepeatIcon({ className = 'w-4 h-4 shrink-0' }: IconProps) {
  return (
    <svg {...baseProps} className={className}>
      <path d="M3 12a9 9 0 0 1 15-6.7L21 8" />
      <path d="M21 3v5h-5" />
      <path d="M21 12a9 9 0 0 1-15 6.7L3 16" />
      <path d="M3 21v-5h5" />
    </svg>
  );
}

export function LightbulbIcon({ className = 'w-5 h-5 shrink-0' }: IconProps) {
  return (
    <svg {...baseProps} className={className}>
      <path d="M9 18h6" />
      <path d="M10 22h4" />
      <path d="M12 2a7 7 0 0 0-4 12.74V16a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1v-1.26A7 7 0 0 0 12 2Z" />
    </svg>
  );
}
