export interface GlowModuleStyle {
  bg: string;
  darkText: boolean;
  barColor: string;
}

export const GLOW_MODULE_STYLES: Record<number, GlowModuleStyle> = {
  0: { bg: '#A368FF', darkText: false, barColor: '#A368FF' },
  1: { bg: '#47C978', darkText: false, barColor: '#47C978' },
  2: { bg: '#F582B2', darkText: false, barColor: '#F582B2' },
  3: { bg: '#3AA6F5', darkText: false, barColor: '#3AA6F5' },
  4: { bg: '#3CC4B6', darkText: false, barColor: '#3CC4B6' },
  5: { bg: '#CCF456', darkText: true, barColor: '#F7B928' },
  6: { bg: '#B6ECFF', darkText: true, barColor: '#FF6B35' }
};

export function GradientGlowBackdrop() {
  return (
    <>
      <div
        className="glow-backdrop-layer fixed inset-0 pointer-events-none z-0 overflow-hidden"
        style={{ background: 'linear-gradient(180deg, #350D68 0%, #290855 100%)' }}
        aria-hidden="true"
      >
        <svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" className="w-full h-full opacity-25">
          <circle cx="1320" cy="140" r="140" fill="#6A45B5" />
          <circle cx="120" cy="480" r="95" fill="#50228F" />
          <circle cx="1220" cy="780" r="120" fill="#4C1D8A" />
          <rect
            x="820"
            y="90"
            width="22"
            height="22"
            rx="6"
            fill="#FFE838"
            opacity="0.5"
            transform="rotate(22 831 101)"
          />
          <circle cx="290" cy="190" r="8" fill="#47C978" opacity="0.6" />
          <circle cx="1090" cy="330" r="7" fill="#F582B2" opacity="0.6" />
        </svg>
      </div>

      <div className="peeking-blob glow-backdrop-layer" aria-hidden="true">
        <svg viewBox="0 0 120 90" className="w-24 h-20">
          <path d="M12,90 C12,32 32,8 60,8 C88,8 108,32 108,90 Z" fill="#FF6B35" />
          <ellipse cx="47" cy="46" rx="10" ry="12" fill="#FFFFFF" />
          <ellipse cx="71" cy="46" rx="10" ry="12" fill="#FFFFFF" />
          <circle cx="49" cy="45" r="4.5" fill="#230A47" />
          <circle cx="73" cy="45" r="4.5" fill="#230A47" />
          <path
            d="M49,64 Q60,72 71,64"
            fill="none"
            stroke="#230A47"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
        </svg>
      </div>
    </>
  );
}

export function GradientGlowPandaAvatar({ className = 'w-16 h-16' }: { className?: string }) {
  return (
    <div
      className={`${className} rounded-full flex items-center justify-center shrink-0 border-2 border-[#F7B928] bg-[#4C1E8A] overflow-hidden`}
    >
      <svg viewBox="0 0 80 80" className="w-[88%] h-[88%]" aria-hidden="true">
        <circle cx="20" cy="22" r="9" fill="#230A47" />
        <circle cx="60" cy="22" r="9" fill="#230A47" />
        <path d="M14,72 C14,34 24,18 40,18 C56,18 66,34 66,72 Z" fill="#FFFFFF" />
        <ellipse cx="30" cy="43" rx="7" ry="8.5" fill="#230A47" transform="rotate(-12 30 43)" />
        <ellipse cx="50" cy="43" rx="7" ry="8.5" fill="#230A47" transform="rotate(12 50 43)" />
        <circle cx="31.5" cy="41.5" r="2.6" fill="#FFFFFF" />
        <circle cx="48.5" cy="41.5" r="2.6" fill="#FFFFFF" />
        <ellipse cx="40" cy="51" rx="4.5" ry="3" fill="#230A47" />
        <circle cx="22" cy="54" r="4.5" fill="#F582B2" opacity="0.8" />
        <circle cx="58" cy="54" r="4.5" fill="#F582B2" opacity="0.8" />
      </svg>
    </div>
  );
}

export function GradientGlowModuleIllustration({ ordem }: { ordem: number }) {
  if (ordem === 0) {
    return (
      <svg viewBox="0 0 130 96" className="w-32 h-24" aria-hidden="true">
        <ellipse cx="65" cy="84" rx="44" ry="7" fill="#230A47" opacity="0.22" />
        <rect x="25" y="54" width="22" height="26" rx="6" fill="#E0C319" />
        <rect x="22" y="51" width="22" height="26" rx="6" fill="#FFE838" />
        <rect x="55" y="38" width="22" height="42" rx="6" fill="#E0C319" />
        <rect x="52" y="35" width="22" height="42" rx="6" fill="#FFE838" />
        <rect x="85" y="20" width="22" height="60" rx="6" fill="#E0C319" />
        <rect x="82" y="17" width="22" height="60" rx="6" fill="#FFE838" />
      </svg>
    );
  }

  if (ordem === 1) {
    return (
      <svg viewBox="0 0 130 96" className="w-32 h-24" aria-hidden="true">
        <ellipse cx="65" cy="84" rx="44" ry="7" fill="#174D2C" opacity="0.22" />
        <circle cx="34" cy="36" r="10" fill="#E0C319" />
        <circle cx="32" cy="34" r="10" fill="#FFE838" />
        <circle cx="58" cy="36" r="10" fill="#E0C319" />
        <circle cx="56" cy="34" r="10" fill="#FFE838" />
        <circle cx="46" cy="58" r="10" fill="#E0C319" />
        <circle cx="44" cy="56" r="10" fill="#FFE838" />
        <text
          x="95"
          y="64"
          textAnchor="middle"
          fontFamily="Fredoka, sans-serif"
          fontWeight="700"
          fontSize="48"
          fill="#E0C319"
        >
          3
        </text>
        <text
          x="92"
          y="61"
          textAnchor="middle"
          fontFamily="Fredoka, sans-serif"
          fontWeight="700"
          fontSize="48"
          fill="#FFE838"
        >
          3
        </text>
      </svg>
    );
  }

  if (ordem === 2) {
    return (
      <svg viewBox="0 0 130 96" className="w-32 h-24" aria-hidden="true">
        <ellipse cx="65" cy="84" rx="46" ry="7" fill="#591835" opacity="0.22" />
        <rect x="16" y="34" width="28" height="32" rx="8" fill="#E0C319" />
        <rect x="14" y="30" width="28" height="32" rx="8" fill="#FFE838" />
        <text
          x="28"
          y="52"
          textAnchor="middle"
          fontFamily="Fredoka, sans-serif"
          fontWeight="700"
          fontSize="20"
          fill="#350D68"
        >
          1
        </text>
        <rect x="52" y="34" width="28" height="32" rx="8" fill="#E0C319" />
        <rect x="50" y="30" width="28" height="32" rx="8" fill="#FFE838" />
        <text
          x="64"
          y="52"
          textAnchor="middle"
          fontFamily="Fredoka, sans-serif"
          fontWeight="700"
          fontSize="20"
          fill="#350D68"
        >
          2
        </text>
        <rect x="88" y="34" width="28" height="32" rx="8" fill="#E0C319" />
        <rect x="86" y="30" width="28" height="32" rx="8" fill="#FFE838" />
        <text
          x="100"
          y="52"
          textAnchor="middle"
          fontFamily="Fredoka, sans-serif"
          fontWeight="700"
          fontSize="20"
          fill="#350D68"
        >
          3
        </text>
      </svg>
    );
  }

  if (ordem === 3) {
    return (
      <svg viewBox="0 0 130 96" className="w-32 h-24" aria-hidden="true">
        <rect x="10" y="24" width="76" height="44" rx="10" fill="#2376B8" opacity="0.45" />
        <polygon
          points="28,32 31,39 39,40 33,45 34,53 28,49 22,53 23,45 17,40 25,39"
          fill="#FFE838"
        />
        <polygon
          points="50,32 53,39 61,40 55,45 56,53 50,49 44,53 45,45 39,40 47,39"
          fill="#FFE838"
        />
        <polygon
          points="72,32 75,39 83,40 77,45 78,53 72,49 66,53 67,45 61,40 69,39"
          fill="#FFE838"
        />
        <path d="M74,96 C74,56 88,42 104,42 C120,42 130,58 130,96 Z" fill="#FFE838" />
        <circle cx="96" cy="68" r="5" fill="#FFFFFF" />
        <circle cx="110" cy="68" r="5" fill="#FFFFFF" />
        <circle cx="97" cy="68" r="2.6" fill="#230A47" />
        <circle cx="111" cy="68" r="2.6" fill="#230A47" />
        <path
          d="M97,79 Q103,85 109,79"
          fill="none"
          stroke="#230A47"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  if (ordem === 4) {
    return (
      <svg viewBox="0 0 130 96" className="w-32 h-24" aria-hidden="true">
        <ellipse cx="65" cy="84" rx="46" ry="7" fill="#134E48" opacity="0.22" />
        <rect x="18" y="24" width="42" height="48" rx="6" fill="#E0C319" />
        <rect x="15" y="21" width="42" height="48" rx="6" fill="#FFE838" />
        <line x1="29" y1="21" x2="29" y2="69" stroke="#D69811" strokeWidth="1.6" />
        <line x1="43" y1="21" x2="43" y2="69" stroke="#D69811" strokeWidth="1.6" />
        <line x1="15" y1="37" x2="57" y2="37" stroke="#D69811" strokeWidth="1.6" />
        <line x1="15" y1="53" x2="57" y2="53" stroke="#D69811" strokeWidth="1.6" />
        <rect x="70" y="24" width="16" height="48" rx="5" fill="#E0C319" />
        <rect x="67" y="21" width="16" height="48" rx="5" fill="#FFE838" />
        <rect x="96" y="54" width="18" height="18" rx="5" fill="#E0C319" />
        <rect x="93" y="51" width="18" height="18" rx="5" fill="#FFE838" />
      </svg>
    );
  }

  if (ordem === 5) {
    return (
      <svg viewBox="0 0 130 96" className="w-32 h-24" aria-hidden="true">
        <rect x="12" y="24" width="46" height="46" rx="14" fill="#350D68" />
        <text
          x="25"
          y="45"
          textAnchor="middle"
          fontFamily="Fredoka, sans-serif"
          fontWeight="700"
          fontSize="18"
          fill="#FFE838"
        >
          +
        </text>
        <text
          x="45"
          y="45"
          textAnchor="middle"
          fontFamily="Fredoka, sans-serif"
          fontWeight="700"
          fontSize="18"
          fill="#FFE838"
        >
          −
        </text>
        <text
          x="25"
          y="63"
          textAnchor="middle"
          fontFamily="Fredoka, sans-serif"
          fontWeight="700"
          fontSize="17"
          fill="#FFE838"
        >
          ×
        </text>
        <text
          x="45"
          y="63"
          textAnchor="middle"
          fontFamily="Fredoka, sans-serif"
          fontWeight="700"
          fontSize="18"
          fill="#FFE838"
        >
          ÷
        </text>
        <path
          d="M62,96 C62,48 80,26 102,26 C110,20 116,22 114,29 C124,38 130,58 130,96 Z"
          fill="#8D5CFF"
        />
        <circle cx="91" cy="56" r="6" fill="#FFFFFF" />
        <circle cx="109" cy="56" r="6" fill="#FFFFFF" />
        <circle cx="92.5" cy="56" r="3" fill="#230A47" />
        <circle cx="110.5" cy="56" r="3" fill="#230A47" />
        <path
          d="M90,69 Q100,77 110,69"
          fill="none"
          stroke="#230A47"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 130 96" className="w-32 h-24" aria-hidden="true">
      <polygon points="34,20 56,31 34,42 12,31" fill="#FFE838" />
      <polygon points="12,31 34,42 34,66 12,55" fill="#F7B928" />
      <polygon points="56,31 34,42 34,66 56,55" fill="#D69811" />
      <path
        d="M62,96 C62,48 80,28 102,28 C110,22 116,24 114,31 C124,40 130,60 130,96 Z"
        fill="#FFE838"
      />
      <circle cx="91" cy="58" r="6" fill="#FFFFFF" />
      <circle cx="109" cy="58" r="6" fill="#FFFFFF" />
      <circle cx="92.5" cy="58" r="3" fill="#230A47" />
      <circle cx="110.5" cy="58" r="3" fill="#230A47" />
      <path
        d="M91,71 Q100,78 109,71"
        fill="none"
        stroke="#230A47"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
    </svg>
  );
}
