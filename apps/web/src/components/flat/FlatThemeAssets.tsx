import React from 'react';

export interface FlatModuleStyle {
  accent: string;
  shadow: string;
  badgeText: string;
  badgeShape: 'circle' | 'hex' | 'rounded' | 'shield';
}

export const FLAT_MODULE_STYLES: Record<number, FlatModuleStyle> = {
  0: { accent: '#FFD633', shadow: '#E6C647', badgeText: '#3D2B1F', badgeShape: 'circle' },
  1: { accent: '#9353D3', shadow: '#B992E6', badgeText: '#FFFDF5', badgeShape: 'hex' },
  2: { accent: '#39A96B', shadow: '#7CCCA0', badgeText: '#FFFDF5', badgeShape: 'rounded' },
  3: { accent: '#F47C20', shadow: '#F5AA6E', badgeText: '#FFFDF5', badgeShape: 'shield' },
  4: { accent: '#E0A81E', shadow: '#EBC86E', badgeText: '#3D2B1F', badgeShape: 'circle' },
  5: { accent: '#EF5B4C', shadow: '#F59A91', badgeText: '#FFFDF5', badgeShape: 'hex' },
  6: { accent: '#FF8FA3', shadow: '#F5B5C1', badgeText: '#3D2B1F', badgeShape: 'rounded' }
};

export function FlatBackdrop() {
  return (
    <div className="flat-scenic-bg fixed inset-0 z-0 pointer-events-none overflow-hidden" aria-hidden="true">
      <svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" className="w-full h-full">
        <rect x="0" y="0" width="1440" height="495" fill="#C2F0FF" />

        <g>
          <rect x="82" y="210" width="38" height="295" rx="8" fill="#7C4B24" />
          <rect x="172" y="190" width="46" height="315" rx="10" fill="#9E6334" />
          <path d="M195,285 L142,232 L154,220 L207,273 Z" fill="#9E6334" />
          <path d="M204,315 L254,265 L265,277 L215,327 Z" fill="#9E6334" />
          <rect x="28" y="250" width="30" height="255" rx="6" fill="#9E6334" />
          <circle cx="110" cy="185" r="82" fill="#48A852" />
          <circle cx="196" cy="148" r="96" fill="#2BB644" />
          <circle cx="48" cy="150" r="108" fill="#8EC641" />
          <circle cx="242" cy="82" r="88" fill="#48A852" />
          <circle cx="132" cy="72" r="92" fill="#8EC641" />
        </g>

        <g>
          <rect x="1326" y="195" width="44" height="310" rx="10" fill="#9E6334" />
          <path d="M1336,285 L1286,235 L1298,223 L1348,273 Z" fill="#9E6334" />
          <circle cx="1365" cy="128" r="115" fill="#8EC641" />
          <circle cx="1265" cy="96" r="84" fill="#48A852" />
          <circle cx="1415" cy="215" r="78" fill="#2BB644" />
        </g>

        <path d="M-20,495 A65,65 0 0,1 110,495 Z" fill="#48A852" />
        <path d="M75,495 A48,48 0 0,1 171,495 Z" fill="#2BB644" />
        <path d="M210,495 A42,42 0 0,1 294,495 Z" fill="#48A852" />
        <path d="M1190,495 A52,52 0 0,1 1294,495 Z" fill="#48A852" />
        <path d="M1265,495 A72,72 0 0,1 1409,495 Z" fill="#2BB644" />

        <rect x="0" y="490" width="1440" height="410" fill="#A3C867" />

        <g fill="#89B349">
          <path d="M88,568 L80,548 L92,558 L98,542 L104,558 L116,548 L108,568 Z" />
          <path d="M342,642 L336,626 L346,634 L351,621 L356,634 L366,626 L360,642 Z" />
          <path d="M624,554 L618,539 L627,547 L632,534 L637,547 L646,539 L640,554 Z" />
          <path d="M965,612 L958,594 L969,603 L975,588 L981,603 L992,594 L985,612 Z" />
          <path d="M196,796 L188,776 L200,786 L206,770 L212,786 L224,776 L216,796 Z" />
          <path d="M512,834 L506,818 L516,826 L521,813 L526,826 L536,818 L530,834 Z" />
          <path d="M1220,572 L1214,557 L1223,565 L1228,552 L1233,565 L1242,557 L1236,572 Z" />
        </g>

        <g>
          <circle cx="145" cy="610" r="4.5" fill="#FFFDF5" />
          <circle cx="145" cy="610" r="2" fill="#FFD633" />
          <circle cx="465" cy="575" r="4.5" fill="#FFFDF5" />
          <circle cx="465" cy="575" r="2" fill="#FFD633" />
          <circle cx="785" cy="665" r="4.5" fill="#FFFDF5" />
          <circle cx="785" cy="665" r="2" fill="#FFD633" />
          <circle cx="1090" cy="560" r="4.5" fill="#FFFDF5" />
          <circle cx="1090" cy="560" r="2" fill="#FFD633" />
          <circle cx="310" cy="842" r="5" fill="#FFFDF5" />
          <circle cx="310" cy="842" r="2.2" fill="#FFD633" />
          <circle cx="255" cy="542" r="3.5" fill="#F47C20" opacity="0.55" />
          <circle cx="882" cy="532" r="3.5" fill="#FF8FA3" opacity="0.6" />
          <circle cx="660" cy="792" r="3.5" fill="#1EA1FF" opacity="0.5" />
          <rect x="405" y="720" width="7" height="7" rx="2" fill="#FFD633" opacity="0.6" transform="rotate(24 408 723)" />
          <rect x="1032" y="690" width="7" height="7" rx="2" fill="#9353D3" opacity="0.45" transform="rotate(-18 1035 693)" />
        </g>

        <g>
          <path d="M845,900 C905,785 1035,748 1190,742 C1310,738 1390,715 1440,685 L1440,900 Z" fill="#1EA1FF" />
          <rect x="975" y="838" width="54" height="5" rx="2.5" fill="#8CD8FF" />
          <rect x="1042" y="838" width="16" height="5" rx="2.5" fill="#8CD8FF" />
          <rect x="1115" y="838" width="40" height="5" rx="2.5" fill="#8CD8FF" />
          <rect x="1165" y="838" width="12" height="5" rx="2.5" fill="#8CD8FF" />
          <rect x="1225" y="838" width="40" height="5" rx="2.5" fill="#8CD8FF" />
          <rect x="1275" y="838" width="12" height="5" rx="2.5" fill="#8CD8FF" />
          <rect x="1335" y="838" width="40" height="5" rx="2.5" fill="#8CD8FF" />

          <g transform="translate(970, 764)">
            <rect x="18" y="42" width="66" height="32" rx="16" fill="#FFE800" />
            <path d="M72,46 L86,30 C90,26 96,30 92,38 L82,56 Z" fill="#FFE800" />
            <circle cx="42" cy="26" r="22" fill="#FFE800" />
            <rect x="4" y="25" width="32" height="14" rx="7" fill="#FF6B00" />
            <ellipse cx="35" cy="19" rx="2.6" ry="3.4" fill="#3D2B1F" />
            <ellipse cx="42" cy="19" rx="2.6" ry="3.4" fill="#3D2B1F" />
          </g>

          <g transform="translate(1112, 796)">
            <rect x="8" y="24" width="34" height="18" rx="9" fill="#FFE800" />
            <circle cx="22" cy="16" r="14" fill="#FFE800" />
            <rect x="2" y="17" width="16" height="7" rx="3.5" fill="#FF6B00" />
            <ellipse cx="18" cy="12" rx="1.8" ry="2.4" fill="#3D2B1F" />
            <ellipse cx="23" cy="12" rx="1.8" ry="2.4" fill="#3D2B1F" />
          </g>

          <g transform="translate(1222, 796)">
            <rect x="8" y="24" width="34" height="18" rx="9" fill="#FFE800" />
            <circle cx="22" cy="16" r="14" fill="#FFE800" />
            <rect x="2" y="17" width="16" height="7" rx="3.5" fill="#FF6B00" />
            <ellipse cx="18" cy="12" rx="1.8" ry="2.4" fill="#3D2B1F" />
            <ellipse cx="23" cy="12" rx="1.8" ry="2.4" fill="#3D2B1F" />
          </g>

          <g transform="translate(1332, 796)">
            <rect x="8" y="24" width="34" height="18" rx="9" fill="#FFE800" />
            <circle cx="22" cy="16" r="14" fill="#FFE800" />
            <rect x="2" y="17" width="16" height="7" rx="3.5" fill="#FF6B00" />
            <ellipse cx="18" cy="12" rx="1.8" ry="2.4" fill="#3D2B1F" />
            <ellipse cx="23" cy="12" rx="1.8" ry="2.4" fill="#3D2B1F" />
          </g>
        </g>
      </svg>
    </div>
  );
}

export function FlatPandaAvatar() {
  return (
    <svg viewBox="0 0 80 80" className="w-16 h-16" aria-hidden="true">
      <circle cx="21" cy="22" r="10.5" fill="#3D2B1F" />
      <circle cx="59" cy="22" r="10.5" fill="#3D2B1F" />
      <ellipse cx="40" cy="44" rx="25" ry="22" fill="#FFFDF5" />
      <ellipse cx="30" cy="42" rx="7.5" ry="9" fill="#3D2B1F" transform="rotate(-12 30 42)" />
      <ellipse cx="50" cy="42" rx="7.5" ry="9" fill="#3D2B1F" transform="rotate(12 50 42)" />
      <ellipse cx="34" cy="40" rx="4.2" ry="5.2" fill="#FFFDF5" />
      <ellipse cx="46" cy="40" rx="4.2" ry="5.2" fill="#FFFDF5" />
      <circle cx="35.2" cy="40" r="2.1" fill="#3D2B1F" />
      <circle cx="44.8" cy="40" r="2.1" fill="#3D2B1F" />
      <ellipse cx="40" cy="49" rx="5" ry="3.4" fill="#3D2B1F" />
      <ellipse cx="24" cy="52" rx="4.5" ry="3" fill="#FF8FA3" opacity="0.65" />
      <ellipse cx="56" cy="52" rx="4.5" ry="3" fill="#FF8FA3" opacity="0.65" />
    </svg>
  );
}

export function FlatBadgeShape({
  num,
  style
}: {
  num: number;
  style: FlatModuleStyle;
}) {
  return (
    <svg viewBox="0 0 44 44" className="w-11 h-11 shrink-0" aria-hidden="true">
      {style.badgeShape === 'circle' && <circle cx="22" cy="22" r="20" fill={style.accent} />}
      {style.badgeShape === 'hex' && (
        <polygon points="22,2 40,12 40,32 22,42 4,32 4,12" fill={style.accent} />
      )}
      {style.badgeShape === 'rounded' && (
        <rect x="3" y="3" width="38" height="38" rx="12" fill={style.accent} />
      )}
      {style.badgeShape === 'shield' && (
        <path d="M22,2 L39,9 L39,23 C39,33 32,39 22,42 C12,39 5,33 5,23 L5,9 Z" fill={style.accent} />
      )}
      <text
        x="22"
        y="28"
        textAnchor="middle"
        fontWeight="700"
        fontSize="19"
        fill={style.badgeText}
      >
        {num}
      </text>
    </svg>
  );
}

export function FlatGearIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-5 h-5 shrink-0" aria-hidden="true">
      <circle cx="12" cy="12" r="8.5" fill="#9E6334" />
      <circle cx="12" cy="12" r="4" fill="#F4EDE0" />
      <rect x="10.5" y="1" width="3" height="4" rx="1.5" fill="#9E6334" />
      <rect x="10.5" y="19" width="3" height="4" rx="1.5" fill="#9E6334" />
      <rect x="1" y="10.5" width="4" height="3" rx="1.5" fill="#9E6334" />
      <rect x="19" y="10.5" width="4" height="3" rx="1.5" fill="#9E6334" />
    </svg>
  );
}

export function FlatProfilesIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-5 h-5 shrink-0" aria-hidden="true">
      <circle cx="9.5" cy="8" r="4" fill="#39A96B" />
      <path d="M3,20 C3,15.5 6,13.5 9.5,13.5 C13,13.5 16,15.5 16,20 Z" fill="#39A96B" />
      <circle cx="17" cy="9.5" r="3" fill="#26593D" />
      <path d="M13.5,20 C13.5,16.8 15.2,15 17.5,15 C19.8,15 21.5,16.8 21.5,20 Z" fill="#26593D" />
    </svg>
  );
}

export function FlatShieldIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-5 h-5 shrink-0" aria-hidden="true">
      <path d="M12,2 L20.5,5.5 L20.5,12.5 C20.5,17.5 16.8,20.8 12,22.5 C7.2,20.8 3.5,17.5 3.5,12.5 L3.5,5.5 Z" fill="#FFD633" />
      <circle cx="12" cy="11.5" r="3.2" fill="#1E78D8" />
    </svg>
  );
}

export function FlatModuleIllustration({ ordem }: { ordem: number }) {
  if (ordem === 0) {
    return (
      <svg viewBox="0 0 128 96" className="w-[122px] h-[92px]" aria-hidden="true">
        <ellipse cx="64" cy="84" rx="52" ry="7" fill="#593F2B" opacity="0.22" />
        <rect x="14" y="79" width="28" height="4" rx="2" fill="#8CD8FF" />
        <rect x="52" y="79" width="24" height="4" rx="2" fill="#8CD8FF" />
        <rect x="86" y="79" width="22" height="4" rx="2" fill="#8CD8FF" />
        <g transform="translate(8, 22)">
          <rect x="12" y="32" width="38" height="24" rx="12" fill="#FFE800" />
          <path d="M44,35 L52,25 C54,23 58,25 56,30 L49,42 Z" fill="#FFE800" />
          <circle cx="26" cy="20" r="15" fill="#FFE800" />
          <rect x="2" y="20" width="20" height="9" rx="4.5" fill="#FF6B00" />
          <ellipse cx="21" cy="15" rx="2" ry="2.6" fill="#3D2B1F" />
          <ellipse cx="26" cy="15" rx="2" ry="2.6" fill="#3D2B1F" />
        </g>
        <g transform="translate(56, 42)">
          <rect x="8" y="20" width="26" height="16" rx="8" fill="#FFE800" />
          <circle cx="18" cy="13" r="10.5" fill="#FFE800" />
          <rect x="2" y="13" width="13" height="6" rx="3" fill="#FF6B00" />
          <ellipse cx="15" cy="10" rx="1.5" ry="2" fill="#3D2B1F" />
          <ellipse cx="19" cy="10" rx="1.5" ry="2" fill="#3D2B1F" />
        </g>
        <g transform="translate(92, 52)">
          <rect x="6" y="14" width="20" height="12" rx="6" fill="#FFE800" />
          <circle cx="14" cy="9" r="8" fill="#FFE800" />
          <rect x="1" y="9" width="10" height="5" rx="2.5" fill="#FF6B00" />
          <ellipse cx="12" cy="7" rx="1.2" ry="1.6" fill="#3D2B1F" />
          <ellipse cx="15" cy="7" rx="1.2" ry="1.6" fill="#3D2B1F" />
        </g>
      </svg>
    );
  }

  if (ordem === 1) {
    return (
      <svg viewBox="0 0 124 96" className="w-[118px] h-[92px]" aria-hidden="true">
        <ellipse cx="62" cy="85" rx="48" ry="6.5" fill="#593F2B" opacity="0.22" />
        <g transform="translate(14, 18)">
          <rect x="10" y="54" width="6" height="12" rx="3" fill="#9353D3" />
          <rect x="19" y="56" width="6" height="12" rx="3" fill="#9353D3" />
          <rect x="28" y="56" width="6" height="12" rx="3" fill="#9353D3" />
          <rect x="37" y="54" width="6" height="12" rx="3" fill="#9353D3" />
          <ellipse cx="26" cy="34" rx="23" ry="26" fill="#9353D3" />
          <rect x="5" y="18" width="42" height="6" rx="3" fill="#FFD633" />
          <ellipse cx="21" cy="32" rx="5.2" ry="6" fill="#FFFDF5" />
          <ellipse cx="31" cy="32" rx="5.2" ry="6" fill="#FFFDF5" />
          <circle cx="22" cy="32" r="2.2" fill="#3D2B1F" />
          <circle cx="30" cy="32" r="2.2" fill="#3D2B1F" />
          <path d="M21,42 Q26,47 31,42" fill="none" stroke="#FFFDF5" strokeWidth="2.6" strokeLinecap="round" />
        </g>
        <g transform="translate(76, 40)">
          <rect x="0" y="6" width="34" height="34" rx="9" fill="#D9AE14" />
          <rect x="0" y="0" width="34" height="34" rx="9" fill="#FFD633" />
          <text x="17" y="24" textAnchor="middle" fontWeight="700" fontSize="22" fill="#3D2B1F">3</text>
        </g>
      </svg>
    );
  }

  if (ordem === 2) {
    return (
      <svg viewBox="0 0 124 96" className="w-[118px] h-[92px]" aria-hidden="true">
        <ellipse cx="62" cy="85" rx="48" ry="6.5" fill="#593F2B" opacity="0.22" />
        <g transform="translate(10, 14)">
          <rect x="12" y="16" width="20" height="48" rx="9" fill="#39A96B" />
          <rect x="12" y="16" width="42" height="19" rx="9" fill="#39A96B" />
          <circle cx="19" cy="14" r="5.5" fill="#FFFDF5" />
          <circle cx="28" cy="14" r="5.5" fill="#FFFDF5" />
          <circle cx="20" cy="14" r="2.2" fill="#3D2B1F" />
          <circle cx="27" cy="14" r="2.2" fill="#3D2B1F" />
          <circle cx="46" cy="22" r="1.8" fill="#26593D" />
          <circle cx="50" cy="22" r="1.8" fill="#26593D" />
          <rect x="34" y="28" width="18" height="3" rx="1.5" fill="#FFFDF5" />
          <rect x="12" y="48" width="20" height="4.5" fill="#F47C20" />
          <rect x="12" y="52.5" width="20" height="11" rx="4" fill="#38BDF8" />
          <rect x="16" y="63" width="4" height="8" rx="2" fill="#F47C20" />
          <rect x="24" y="63" width="4" height="8" rx="2" fill="#F47C20" />
        </g>
        <g transform="translate(76, 20)">
          <rect x="4" y="44" width="26" height="20" rx="6" fill="#1E78D8" />
          <text x="17" y="59" textAnchor="middle" fontWeight="700" fontSize="14" fill="#FFFDF5">1</text>
          <rect x="4" y="22" width="26" height="20" rx="6" fill="#FFD633" />
          <text x="17" y="37" textAnchor="middle" fontWeight="700" fontSize="14" fill="#3D2B1F">2</text>
          <rect x="4" y="0" width="26" height="20" rx="6" fill="#EF5B4C" />
          <text x="17" y="15" textAnchor="middle" fontWeight="700" fontSize="14" fill="#FFFDF5">3</text>
        </g>
      </svg>
    );
  }

  if (ordem === 3) {
    return (
      <svg viewBox="0 0 124 96" className="w-[118px] h-[92px]" aria-hidden="true">
        <ellipse cx="62" cy="86" rx="44" ry="6" fill="#593F2B" opacity="0.22" />
        <circle cx="32" cy="22" r="9.5" fill="#F47C20" />
        <rect x="23" y="20" width="18" height="3.5" rx="1.5" fill="#FFD633" />
        <circle cx="92" cy="20" r="9.5" fill="#EF5B4C" />
        <circle cx="89" cy="18" r="2.5" fill="#FFD633" />
        <circle cx="95" cy="23" r="2.2" fill="#FFD633" />
        <circle cx="24" cy="48" r="8" fill="#F47C20" />
        <circle cx="22" cy="46" r="2" fill="#EF5B4C" />
        <circle cx="27" cy="50" r="2" fill="#FFD633" />
        <g transform="translate(46, 12)">
          <path d="M2,10 C0,2 10,2 12,10 Z" fill="#F47C20" />
          <path d="M24,10 C26,2 16,2 14,10 Z" fill="#F47C20" />
          <path d="M4,60 C-10,58 -16,66 -12,68 L6,66 Z" fill="#F47C20" />
          <rect x="4" y="8" width="18" height="56" rx="9" fill="#F47C20" />
          <rect x="4" y="12" width="18" height="4" fill="#3BD18A" />
          <ellipse cx="10.5" cy="21" rx="3.2" ry="3.8" fill="#FFFDF5" />
          <ellipse cx="15.5" cy="21" rx="3.2" ry="3.8" fill="#FFFDF5" />
          <circle cx="11" cy="21" r="1.4" fill="#3D2B1F" />
          <circle cx="15" cy="21" r="1.4" fill="#3D2B1F" />
          <circle cx="13" cy="29" r="6" fill="#7C3F14" />
          <rect x="4" y="38" width="18" height="20" fill="#FFE800" />
          <rect x="4" y="45" width="18" height="6" fill="#3BD18A" />
          <path d="M4,46 Q-8,46 -10,34" fill="none" stroke="#F47C20" strokeWidth="4.5" strokeLinecap="round" />
          <path d="M22,46 Q34,46 36,34" fill="none" stroke="#F47C20" strokeWidth="4.5" strokeLinecap="round" />
          <rect x="7" y="63" width="4" height="11" rx="2" fill="#F47C20" />
          <rect x="15" y="63" width="4" height="11" rx="2" fill="#F47C20" />
        </g>
      </svg>
    );
  }

  if (ordem === 4) {
    return (
      <svg viewBox="0 0 124 96" className="w-[118px] h-[92px]" aria-hidden="true">
        <ellipse cx="62" cy="86" rx="48" ry="6" fill="#593F2B" opacity="0.22" />
        <g transform="translate(8, 12)">
          <ellipse cx="14" cy="36" rx="12" ry="8" fill="#9E551C" transform="rotate(-24 14 36)" />
          <ellipse cx="62" cy="36" rx="12" ry="8" fill="#9E551C" transform="rotate(24 62 36)" />
          <path d="M14,68 C14,30 22,12 38,12 C54,12 62,30 62,68 Z" fill="#9E551C" />
          <path d="M28,12 C28,5 48,5 48,12 Z" fill="#FFFDF5" />
          <rect x="26" y="11" width="24" height="4" rx="2" fill="#D92D20" />
          <path d="M38,6 C40,8 40,10 38,11 C36,10 36,8 38,6 Z" fill="#39A96B" />
          <ellipse cx="38" cy="35" rx="13" ry="9" fill="#C77B46" />
          <ellipse cx="38" cy="31" rx="5.5" ry="3.8" fill="#231914" />
          <rect x="14" y="48" width="48" height="22" rx="6" fill="#E0A81E" />
          <rect x="14" y="47" width="48" height="5" fill="#FFE800" />
          <rect x="35" y="47" width="6" height="6" rx="1.5" fill="#1E78D8" />
          <polygon points="36,53 40,53 40,65 38,68 36,65" fill="#FFE800" />
          <rect x="24" y="69" width="7" height="6" rx="2" fill="#9E551C" />
          <rect x="45" y="69" width="7" height="6" rx="2" fill="#9E551C" />
        </g>
        <g transform="translate(82, 20)">
          <rect x="0" y="4" width="14" height="62" rx="4" fill="#FFD633" />
          <rect x="0" y="16" width="14" height="2" fill="#D9AE14" />
          <rect x="0" y="28" width="14" height="2" fill="#D9AE14" />
          <rect x="0" y="40" width="14" height="2" fill="#D9AE14" />
          <rect x="0" y="52" width="14" height="2" fill="#D9AE14" />
          <rect x="20" y="50" width="16" height="16" rx="4" fill="#F47C20" />
        </g>
      </svg>
    );
  }

  if (ordem === 5) {
    return (
      <svg viewBox="0 0 124 96" className="w-[118px] h-[92px]" aria-hidden="true">
        <ellipse cx="62" cy="86" rx="48" ry="6" fill="#593F2B" opacity="0.22" />
        <g transform="translate(12, 22)">
          <circle cx="18" cy="14" r="5" fill="#A8A4B8" />
          <circle cx="34" cy="14" r="5" fill="#A8A4B8" />
          <rect x="10" y="16" width="38" height="42" rx="18" fill="#A8A4B8" />
          <rect x="34" y="26" width="22" height="16" rx="8" fill="#BDB9CC" />
          <circle cx="48" cy="32" r="2" fill="#6B667A" />
          <circle cx="53" cy="32" r="2" fill="#6B667A" />
          <ellipse cx="24" cy="27" rx="4.5" ry="5.5" fill="#FFFDF5" />
          <ellipse cx="32" cy="27" rx="4.5" ry="5.5" fill="#FFFDF5" />
          <circle cx="25" cy="27" r="2" fill="#3D2B1F" />
          <circle cx="31" cy="27" r="2" fill="#3D2B1F" />
          <rect x="12" y="44" width="34" height="14" rx="7" fill="#EF5B4C" />
          <rect x="18" y="57" width="6" height="8" rx="3" fill="#EF5B4C" />
          <rect x="34" y="57" width="6" height="8" rx="3" fill="#EF5B4C" />
        </g>
        <g transform="translate(76, 18)">
          <circle cx="18" cy="18" r="15" fill="#FFD633" />
          <rect x="15.5" y="10" width="5" height="16" rx="2.5" fill="#3D2B1F" />
          <rect x="10" y="15.5" width="16" height="5" rx="2.5" fill="#3D2B1F" />
          <circle cx="24" cy="52" r="14" fill="#39A96B" />
          <rect x="16" y="47.5" width="16" height="3.8" rx="1.9" fill="#FFFDF5" />
          <rect x="16" y="53.2" width="16" height="3.8" rx="1.9" fill="#FFFDF5" />
        </g>
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 124 96" className="w-[118px] h-[92px]" aria-hidden="true">
      <ellipse cx="62" cy="86" rx="48" ry="6" fill="#593F2B" opacity="0.22" />
      <g transform="translate(8, 6)">
        <polygon points="32,18 42,6 46,20" fill="#9353D3" />
        <circle cx="44" cy="8" r="5" fill="#FF4FA3" />
        <circle cx="49" cy="13" r="4" fill="#FFD633" />
        <path d="M22,20 C16,20 14,26 16,30 L24,26 Z" fill="#3D2B1F" />
        <path d="M22,22 C36,18 42,32 38,48" fill="none" stroke="#FF8FA3" strokeWidth="6" strokeLinecap="round" />
        <circle cx="30" cy="23" r="4.2" fill="#FFFDF5" />
        <circle cx="29.5" cy="23" r="2" fill="#3D2B1F" />
        <path d="M16,46 L56,46 C56,58 46,64 32,64 L24,64 L24,52 L16,52 Z" fill="#FF8FA3" />
        <rect x="34" y="62" width="3.5" height="20" rx="1.5" fill="#FF8FA3" />
        <path d="M34,64 L22,74 L38,70" fill="none" stroke="#FF8FA3" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <g transform="translate(74, 34)">
        <polygon points="18,4 34,12 18,20 2,12" fill="#8CD8FF" />
        <polygon points="2,12 18,20 18,38 2,30" fill="#1E78D8" />
        <polygon points="34,12 18,20 18,38 34,30" fill="#1355A0" />
        <polygon points="38,18 48,48 28,48" fill="#FFD633" />
        <ellipse cx="38" cy="48" rx="10" ry="3.5" fill="#E0A81E" />
      </g>
    </svg>
  );
}
