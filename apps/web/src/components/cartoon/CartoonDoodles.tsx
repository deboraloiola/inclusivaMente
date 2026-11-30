import React from 'react';

export interface CartoonModuleStyle {
  tilt: string;
  badgeColor: string;
  tintRgba: string;
  scribbleColor: string;
  seed: number;
}

export const CARTOON_MODULE_STYLES: Record<number, CartoonModuleStyle> = {
  0: {
    tilt: '-0.8deg',
    badgeColor: '#E03E36',
    tintRgba: 'rgba(235, 130, 115, 0.22)',
    scribbleColor: 'rgba(224, 62, 54, 0.25)',
    seed: 1001
  },
  1: {
    tilt: '0.6deg',
    badgeColor: '#45A847',
    tintRgba: 'rgba(116, 198, 110, 0.24)',
    scribbleColor: 'rgba(69, 168, 71, 0.25)',
    seed: 1002
  },
  2: {
    tilt: '-0.5deg',
    badgeColor: '#7E43A8',
    tintRgba: 'rgba(247, 219, 98, 0.28)',
    scribbleColor: 'rgba(126, 67, 168, 0.22)',
    seed: 1003
  },
  3: {
    tilt: '0.7deg',
    badgeColor: '#F07A28',
    tintRgba: 'rgba(128, 198, 92, 0.26)',
    scribbleColor: 'rgba(240, 122, 40, 0.24)',
    seed: 1004
  },
  4: {
    tilt: '-0.6deg',
    badgeColor: '#2E6F9E',
    tintRgba: 'rgba(246, 195, 78, 0.28)',
    scribbleColor: 'rgba(46, 111, 158, 0.24)',
    seed: 1005
  },
  5: {
    tilt: '0.5deg',
    badgeColor: '#E85D56',
    tintRgba: 'rgba(242, 122, 62, 0.24)',
    scribbleColor: 'rgba(232, 93, 86, 0.25)',
    seed: 1006
  },
  6: {
    tilt: '-0.7deg',
    badgeColor: '#2E9B8C',
    tintRgba: 'rgba(130, 205, 195, 0.24)',
    scribbleColor: 'rgba(46, 155, 140, 0.25)',
    seed: 1007
  }
};

export function CartoonPandaAvatar() {
  return (
    <svg viewBox="0 0 92 92" className="w-20 h-20 shrink-0" filter="url(#crayon-rough)" aria-hidden="true">
      <circle cx="24" cy="24" r="11" fill="#3B3732" stroke="#23201D" strokeWidth="2.2" />
      <circle cx="68" cy="24" r="11" fill="#3B3732" stroke="#23201D" strokeWidth="2.2" />
      <ellipse cx="46" cy="50" rx="28" ry="25" fill="#FFFDF8" />
      <path d="M20,48 C18,32 31,22 48,24 C64,25 75,35 73,52 C72,68 58,76 44,75 C28,74 19,65 20,48 Z" fill="none" stroke="#2E2A26" strokeWidth="2.6" strokeLinecap="round" />
      <ellipse cx="34" cy="47" rx="7.5" ry="9" fill="#3B3732" transform="rotate(-14 34 47)" />
      <ellipse cx="58" cy="47" rx="7.5" ry="9" fill="#3B3732" transform="rotate(14 58 47)" />
      <circle cx="35" cy="45.5" r="2.2" fill="#FFFDF8" />
      <circle cx="57" cy="45.5" r="2.2" fill="#FFFDF8" />
      <circle cx="25" cy="58" r="6" fill="#F49AA8" opacity="0.72" />
      <circle cx="67" cy="58" r="6" fill="#F49AA8" opacity="0.72" />
      <ellipse cx="46" cy="55" rx="4.2" ry="2.8" fill="#23201D" />
      <path d="M40,61 Q46,66 52,61" fill="none" stroke="#23201D" strokeWidth="2.3" strokeLinecap="round" />
    </svg>
  );
}

export function CartoonSquiggleUnderline() {
  return (
    <svg viewBox="0 0 320 12" className="w-64 sm:w-80 h-3 -mt-0.5" filter="url(#crayon-rough)" aria-hidden="true">
      <path d="M4,7 Q65,2 135,7 T260,6 T316,5" fill="none" stroke="#F07A28" strokeWidth="3.6" strokeLinecap="round" opacity="0.85" />
    </svg>
  );
}

export function CartoonGearIcon() {
  return (
    <svg viewBox="0 0 28 28" className="w-5 h-5 shrink-0" filter="url(#crayon-rough)" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="14" cy="14" r="4" />
      <path d="M14,3 L14,6 M14,22 L14,25 M3,14 L6,14 M22,14 L25,14 M6.5,6.5 L8.6,8.6 M19.4,19.4 L21.5,21.5 M21.5,6.5 L19.4,8.6 M8.6,19.4 L6.5,21.5" />
    </svg>
  );
}

export function CartoonProfilesIcon() {
  return (
    <svg viewBox="0 0 28 28" className="w-5 h-5 shrink-0" filter="url(#crayon-rough)" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="10.5" cy="9.5" r="3.6" />
      <path d="M4.5,22 C5.5,17 8,15.5 10.5,15.5 C13,15.5 15.5,17 16.5,22" />
      <circle cx="19.5" cy="10.5" r="2.8" />
      <path d="M17,21 C17.8,17.8 19.2,16.8 21,16.8 C22.5,16.8 23.8,17.8 24.5,21" />
    </svg>
  );
}

export function CartoonShieldIcon() {
  return (
    <svg viewBox="0 0 28 28" className="w-5 h-5 shrink-0" filter="url(#crayon-rough)" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M14,3.5 L22,6.8 L22,13.5 C22,18.8 18.4,22.4 14,24.5 C9.6,22.4 6,18.8 6,13.5 L6,6.8 Z" />
    </svg>
  );
}

export function CartoonArrowIcon() {
  return (
    <svg viewBox="0 0 28 16" className="w-6 h-4 shrink-0" filter="url(#crayon-rough)" fill="none" stroke="#2E6F9E" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M2,9 Q12,6 23,8 M18,3 L24,8 L18,13" />
    </svg>
  );
}

export function CartoonModuleDoodle({ ordem }: { ordem: number }) {
  if (ordem === 0) {
    return (
      <svg viewBox="0 0 118 90" className="w-[108px] h-[82px]" filter="url(#crayon-rough)" aria-hidden="true">
        <rect x="14" y="54" width="22" height="28" rx="4" fill="#E35D52" opacity="0.88" />
        <path d="M16,53 L35,54 L34,82 L15,81 Z" fill="none" stroke="#2D2A26" strokeWidth="2.2" />
        <rect x="45" y="37" width="22" height="45" rx="4" fill="#F2903D" opacity="0.88" />
        <path d="M47,36 L66,37 L65,82 L46,81 Z" fill="none" stroke="#2D2A26" strokeWidth="2.2" />
        <rect x="76" y="16" width="24" height="66" rx="4" fill="#4C95D6" opacity="0.88" />
        <path d="M78,15 L99,16 L98,82 L77,81 Z" fill="none" stroke="#2D2A26" strokeWidth="2.2" />
        <path d="M18,62 L32,68 M48,48 L63,56 M80,28 L96,38" stroke="#FFFDF8" strokeWidth="2.4" strokeLinecap="round" opacity="0.7" />
      </svg>
    );
  }

  if (ordem === 1) {
    return (
      <svg viewBox="0 0 120 90" className="w-[110px] h-[82px]" filter="url(#crayon-rough)" aria-hidden="true">
        <text x="20" y="52" fontFamily="Caveat Brush, cursive" fontSize="38" fill="#E03E36">1</text>
        <circle cx="24" cy="68" r="4.5" fill="#E03E36" />
        <text x="54" y="48" fontFamily="Caveat Brush, cursive" fontSize="40" fill="#45A847">2</text>
        <circle cx="56" cy="66" r="4.2" fill="#45A847" />
        <circle cx="68" cy="66" r="4.2" fill="#45A847" />
        <text x="88" y="54" fontFamily="Caveat Brush, cursive" fontSize="42" fill="#7E43A8">3</text>
        <circle cx="88" cy="70" r="4" fill="#7E43A8" />
        <circle cx="99" cy="70" r="4" fill="#7E43A8" />
        <circle cx="94" cy="80" r="4" fill="#7E43A8" />
      </svg>
    );
  }

  if (ordem === 2) {
    return (
      <svg viewBox="0 0 116 92" className="w-[106px] h-[84px]" filter="url(#crayon-rough)" aria-hidden="true">
        <path d="M35,54 C24,52 18,58 24,62 C29,65 36,61 36,61" fill="#E84E44" />
        <path d="M74,50 C88,48 96,55 88,61 C82,65 73,59 73,59" fill="#E84E44" />
        <path d="M40,26 C40,14 68,14 70,30 C72,42 78,48 76,62 C74,74 38,76 36,62 C34,50 40,42 40,26 Z" fill="#F5DF5C" />
        <path d="M42,27 C42,15 69,16 71,31 C73,43 77,50 75,63 C72,74 39,75 37,61 C36,49 42,41 42,27 Z" fill="none" stroke="#2D2A26" strokeWidth="2.2" />
        <polygon points="40,32 28,36 40,40" fill="#F08A28" stroke="#2D2A26" strokeWidth="1.8" strokeLinejoin="round" />
        <circle cx="52" cy="27" r="2.2" fill="#23201D" />
        <circle cx="62" cy="28" r="2.2" fill="#23201D" />
        <path d="M48,54 L47,59 M56,56 L55,62 M64,54 L63,59 M52,63 L51,67 M60,63 L59,67" stroke="#E0622D" strokeWidth="2" strokeLinecap="round" />
        <path d="M50,73 L48,86 M48,86 L43,88 M48,86 L53,88 M62,73 L63,86 M63,86 L58,88 M63,86 L68,88" stroke="#2D2A26" strokeWidth="2.1" strokeLinecap="round" />
      </svg>
    );
  }

  if (ordem === 3) {
    return (
      <svg viewBox="0 0 124 94" className="w-[114px] h-[86px]" filter="url(#crayon-rough)" aria-hidden="true">
        <polygon points="82,22 96,17 88,31" fill="#FFFDF8" stroke="#FFFDF8" strokeWidth="2" />
        <polygon points="87,37 102,34 90,46" fill="#FFFDF8" stroke="#FFFDF8" strokeWidth="2" />
        <polygon points="88,52 103,52 90,62" fill="#FFFDF8" stroke="#FFFDF8" strokeWidth="2" />
        <polygon points="94,67 107,60 105,74" fill="#FFFDF8" stroke="#FFFDF8" strokeWidth="2" />
        <path d="M18,32 C18,22 46,20 56,20 L58,10 C64,10 66,18 66,18 L72,11 C78,12 78,22 78,26 C88,36 86,58 88,70 C98,74 112,80 116,88 L64,88 C62,72 64,54 62,44 C46,45 18,46 18,32 Z" fill="#77BE44" />
        <path d="M20,33 C20,23 47,21 57,21 L59,11 C65,11 67,19 67,19 L73,12 C79,13 79,23 79,27 C89,37 87,59 89,71 C99,75 111,81 115,88 M66,88 C64,72 66,54 64,45 C47,46 20,47 20,33" fill="none" stroke="#232B1D" strokeWidth="2.3" strokeLinecap="round" />
        <circle cx="27" cy="29" r="4" fill="none" stroke="#2D7BE0" strokeWidth="2.4" />
        <circle cx="38" cy="30" r="4" fill="none" stroke="#2D7BE0" strokeWidth="2.4" />
        <circle cx="62" cy="17" r="2.2" fill="#23201D" />
        <circle cx="72" cy="18" r="2.2" fill="#23201D" />
        <path d="M48,36 Q52,42 56,35 Z" fill="#E86E5C" stroke="#23201D" strokeWidth="1.6" />
        <path d="M64,56 L36,55 M36,55 L28,50 M36,55 L27,56 M36,55 L30,61" stroke="#2D7BE0" strokeWidth="2.6" strokeLinecap="round" />
        <path d="M68,69 L48,79 M48,79 L41,73 M48,79 L40,80" stroke="#2D7BE0" strokeWidth="2.6" strokeLinecap="round" />
      </svg>
    );
  }

  if (ordem === 4) {
    return (
      <svg viewBox="0 0 116 92" className="w-[106px] h-[84px]" filter="url(#crayon-rough)" aria-hidden="true">
        <rect x="20" y="10" width="20" height="72" rx="3" fill="#F2C85B" />
        <path d="M22,9 L41,10 L40,82 L21,81 Z" fill="none" stroke="#2D2A26" strokeWidth="2.2" />
        <path d="M21,22 L40,22 M21,34 L40,34 M21,46 L40,46 M21,58 L40,58 M21,70 L40,70" stroke="#2D2A26" strokeWidth="1.7" />
        <rect x="54" y="60" width="20" height="20" rx="3" fill="#F7D674" />
        <path d="M56,59 L75,60 L74,80 L55,79 Z" fill="none" stroke="#2D2A26" strokeWidth="2.1" />
        <rect x="82" y="60" width="20" height="20" rx="3" fill="#F7D674" />
        <path d="M84,59 L103,60 L102,80 L83,79 Z" fill="none" stroke="#2D2A26" strokeWidth="2.1" />
        <rect x="68" y="36" width="20" height="20" rx="3" fill="#F2C85B" />
        <path d="M70,35 L89,36 L88,56 L69,55 Z" fill="none" stroke="#2D2A26" strokeWidth="2.1" />
      </svg>
    );
  }

  if (ordem === 5) {
    return (
      <svg viewBox="0 0 118 92" className="w-[108px] h-[84px]" filter="url(#crayon-rough)" aria-hidden="true">
        <path d="M24,86 C26,48 36,14 60,14 C82,14 92,48 94,86 Z" fill="#F26829" />
        <path d="M38,24 C32,42 28,64 26,84 M82,24 C86,44 90,64 92,84" fill="none" stroke="#8C3416" strokeWidth="4.2" strokeLinecap="round" />
        <ellipse cx="64" cy="54" rx="20" ry="23" fill="#F7B39C" />
        <circle cx="52" cy="30" r="2.2" fill="#23201D" />
        <circle cx="71" cy="31" r="2.2" fill="#23201D" />
        <path d="M48,24 L56,24 M68,25 L75,26" stroke="#5E230E" strokeWidth="2.1" strokeLinecap="round" />
        <ellipse cx="64" cy="45" rx="2.4" ry="3.6" fill="none" stroke="#B84A24" strokeWidth="1.8" />
        <ellipse cx="71" cy="46" rx="2.4" ry="3.6" fill="none" stroke="#B84A24" strokeWidth="1.8" />
        <path d="M58,60 Q67,58 74,56" fill="none" stroke="#2D2A26" strokeWidth="2.4" strokeLinecap="round" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 124 94" className="w-[114px] h-[86px]" filter="url(#crayon-rough)" aria-hidden="true">
      <path d="M22,88 C18,80 24,74 20,68 C16,62 24,56 20,48 C16,40 24,36 28,32 L26,18 C30,12 36,16 36,26 L44,16 C49,14 52,20 48,30 C58,34 64,46 60,56 C56,64 58,76 62,88 Z" fill="#FFFDF8" />
      <path d="M23,88 C19,80 25,74 21,68 C17,62 25,56 21,48 C17,40 25,36 29,32 L27,18 C31,12 37,16 37,26 L45,16 C50,14 53,20 49,30 C59,34 65,46 61,56 C57,64 59,76 63,88" fill="none" stroke="#2D2A26" strokeWidth="2.1" strokeLinecap="round" />
      <circle cx="38" cy="39" r="2.1" fill="#23201D" />
      <circle cx="48" cy="37" r="2.1" fill="#23201D" />
      <circle cx="32" cy="48" r="6" fill="#F49AA8" opacity="0.78" />
      <path d="M51,44 L54,48 L57,44" fill="none" stroke="#2D2A26" strokeWidth="1.8" strokeLinecap="round" />
      <polygon points="88,42 110,50 88,58 66,50" fill="#A6D9F5" opacity="0.9" />
      <polygon points="66,50 88,58 88,82 66,74" fill="#77B9E0" opacity="0.9" />
      <polygon points="110,50 88,58 88,82 110,74" fill="#9BD492" opacity="0.9" />
      <path d="M89,41 L111,49 L110,74 L88,82 L67,74 L67,50 Z M67,50 L88,58 L110,50 M88,58 L88,82" fill="none" stroke="#2D2A26" strokeWidth="2.1" strokeLinejoin="round" />
    </svg>
  );
}
