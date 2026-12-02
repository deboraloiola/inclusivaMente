import React, { useEffect, useRef } from 'react';

export function createRng(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function setupCanvas(canvas: HTMLCanvasElement) {
  const rect = canvas.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = Math.max(10, Math.round(rect.width));
  const h = Math.max(10, Math.round(rect.height));
  if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
  }
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);
  return { ctx, w, h };
}

function drawChalkStroke(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  color: string,
  width: number,
  rng: () => number,
  density = 1
) {
  const dist = Math.hypot(x2 - x1, y2 - y1);
  const steps = Math.max(4, Math.floor(dist * 0.85 * density));
  ctx.fillStyle = color;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const cx = x1 + (x2 - x1) * t;
    const cy = y1 + (y2 - y1) * t;
    const count = Math.max(2, Math.floor(width * 0.9));
    for (let k = 0; k < count; k++) {
      const rx = (rng() - 0.5) * width;
      const ry = (rng() - 0.5) * width;
      const sz = 0.8 + rng() * 1.9;
      ctx.globalAlpha = 0.16 + rng() * 0.38;
      ctx.fillRect(cx + rx, cy + ry, sz, sz);
    }
  }
  ctx.globalAlpha = 1;
}

function drawWobblyRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  rng: () => number,
  jitter = 3.2
): Array<[number, number]> {
  const safeR = Math.min(r, w * 0.35, h * 0.35);
  const pts: Array<[number, number]> = [];
  const segsH = Math.max(4, Math.min(10, Math.round(w / 45)));
  const segsV = Math.max(3, Math.min(8, Math.round(h / 45)));
  for (let i = 0; i <= segsH; i++) {
    const t = i / segsH;
    pts.push([x + safeR + (w - 2 * safeR) * t + (rng() - 0.5) * jitter, y + (rng() - 0.5) * jitter]);
  }
  for (let i = 1; i <= segsV; i++) {
    const t = i / segsV;
    pts.push([x + w + (rng() - 0.5) * jitter, y + safeR + (h - 2 * safeR) * t + (rng() - 0.5) * jitter]);
  }
  for (let i = 1; i <= segsH; i++) {
    const t = i / segsH;
    pts.push([x + w - safeR - (w - 2 * safeR) * t + (rng() - 0.5) * jitter, y + h + (rng() - 0.5) * jitter]);
  }
  for (let i = 1; i < segsV; i++) {
    const t = i / segsV;
    pts.push([x + (rng() - 0.5) * jitter, y + h - safeR - (h - 2 * safeR) * t + (rng() - 0.5) * jitter]);
  }
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) {
    const prev = pts[i - 1];
    const curr = pts[i];
    ctx.quadraticCurveTo(prev[0], prev[1], (prev[0] + curr[0]) / 2, (prev[1] + curr[1]) / 2);
  }
  ctx.closePath();
  return pts;
}

function drawSkyAndMeadow(canvas: HTMLCanvasElement) {
  const setup = setupCanvas(canvas);
  if (!setup) return;
  const { ctx, w, h } = setup;
  const rng = createRng(4201);

  ctx.fillStyle = '#7EB5E4';
  ctx.fillRect(0, 0, w, h);

  for (let i = 0; i < 28; i++) {
    const bx = rng() * w;
    const by = rng() * h * 0.85;
    const br = 80 + rng() * 190;
    const g = ctx.createRadialGradient(bx, by, 10, bx, by, br);
    g.addColorStop(0, rng() > 0.5 ? 'rgba(155, 203, 240, 0.24)' : 'rgba(98, 157, 212, 0.16)');
    g.addColorStop(1, 'rgba(126, 181, 228, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(bx - br, by - br, br * 2, br * 2);
  }

  for (let x = 0; x < w; x += 5) {
    ctx.fillStyle = rng() > 0.5 ? 'rgba(255, 255, 255, 0.055)' : 'rgba(40, 75, 115, 0.045)';
    ctx.fillRect(x, 0, 2, h);
  }

  for (let i = 0; i < Math.min(2600, Math.floor((w * h) / 480)); i++) {
    ctx.fillStyle = rng() > 0.5 ? 'rgba(255,255,255,0.08)' : 'rgba(35,65,100,0.05)';
    ctx.fillRect(rng() * w, rng() * h, 1.5 + rng() * 2, 1.5 + rng() * 2);
  }

  const meadowTop = h - 98;
  ctx.beginPath();
  ctx.moveTo(0, h);
  ctx.lineTo(0, meadowTop + 10);
  for (let x = 0; x <= w + 30; x += 28) {
    const wave = Math.sin(x * 0.008) * 10 + (rng() - 0.5) * 9;
    ctx.lineTo(x, meadowTop + wave);
  }
  ctx.lineTo(w, h);
  ctx.closePath();
  ctx.fillStyle = '#5EA847';
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(0, h);
  ctx.lineTo(0, meadowTop + 26);
  for (let x = 0; x <= w + 30; x += 32) {
    const wave = Math.cos(x * 0.011) * 7 + (rng() - 0.5) * 7;
    ctx.lineTo(x, meadowTop + 24 + wave);
  }
  ctx.lineTo(w, h);
  ctx.closePath();
  ctx.fillStyle = '#6BB552';
  ctx.globalAlpha = 0.78;
  ctx.fill();
  ctx.globalAlpha = 1;

  for (let x = 0; x < w; x += 14) {
    const yEdge = meadowTop + Math.sin(x * 0.008) * 10;
    drawChalkStroke(ctx, x, yEdge - 3, x + 10, yEdge + 5, '#4A8E36', 6, rng, 0.5);
  }

  const flowerColors = ['#F7DF4A', '#FFFDF5', '#E8534A'];
  const flowerCount = Math.max(8, Math.floor(w / 95));
  for (let i = 0; i < flowerCount; i++) {
    const fx = 30 + (i / flowerCount) * (w - 60) + (rng() - 0.5) * 35;
    const fy = meadowTop + 26 + rng() * 52;
    const col = flowerColors[i % flowerColors.length];
    ctx.strokeStyle = '#3E7A2C';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(fx, fy + 14);
    ctx.quadraticCurveTo(fx + (rng() - 0.5) * 6, fy + 7, fx, fy);
    ctx.stroke();

    ctx.strokeStyle = col;
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    for (let p = 0; p < 5; p++) {
      const ang = (p / 5) * Math.PI * 2 + rng() * 0.3;
      ctx.beginPath();
      ctx.moveTo(fx, fy);
      ctx.lineTo(fx + Math.cos(ang) * 6.5, fy + Math.sin(ang) * 6.5);
      ctx.stroke();
    }
    ctx.fillStyle = col === '#F7DF4A' ? '#E87E2A' : '#F7DF4A';
    ctx.beginPath();
    ctx.arc(fx, fy, 2.3, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawChalkCloud(canvas: HTMLCanvasElement, seed: number) {
  const setup = setupCanvas(canvas);
  if (!setup) return;
  const { ctx, w, h } = setup;
  const rng = createRng(seed);

  const bumps: Array<{ x: number; y: number; r: number }> = [];
  const padX = 28;
  const padY = 24;
  const topSteps = Math.max(5, Math.floor(w / 105));
  for (let i = 0; i <= topSteps; i++) {
    const t = i / topSteps;
    bumps.push({ x: padX + (w - padX * 2) * t, y: padY + 8 + (rng() - 0.5) * 14, r: 34 + rng() * 20 });
    bumps.push({ x: padX + (w - padX * 2) * t, y: h - padY - 8 + (rng() - 0.5) * 14, r: 34 + rng() * 20 });
  }
  const sideSteps = Math.max(2, Math.floor(h / 75));
  for (let i = 1; i < sideSteps; i++) {
    const t = i / sideSteps;
    bumps.push({ x: padX + 4 + (rng() - 0.5) * 10, y: padY + (h - padY * 2) * t, r: 32 + rng() * 16 });
    bumps.push({ x: w - padX - 4 + (rng() - 0.5) * 10, y: padY + (h - padY * 2) * t, r: 32 + rng() * 16 });
  }

  ctx.fillStyle = 'rgba(255, 253, 248, 0.92)';
  ctx.beginPath();
  ctx.roundRect(padX + 4, padY + 4, Math.max(10, w - padX * 2 - 8), Math.max(10, h - padY * 2 - 8), 32);
  ctx.fill();

  for (const b of bumps) {
    const grad = ctx.createRadialGradient(b.x, b.y, b.r * 0.25, b.x, b.y, b.r);
    grad.addColorStop(0, 'rgba(255, 253, 248, 0.94)');
    grad.addColorStop(0.68, 'rgba(255, 253, 248, 0.72)');
    grad.addColorStop(1, 'rgba(255, 253, 248, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#FFFDF8';
    for (let s = 0; s < 52; s++) {
      const ang = rng() * Math.PI * 2;
      const rad = b.r * (0.58 + rng() * 0.56);
      const sx = b.x + Math.cos(ang) * rad;
      const sy = b.y + Math.sin(ang) * rad;
      ctx.globalAlpha = 0.22 + rng() * 0.55;
      const sz = 1.2 + rng() * 2.8;
      ctx.fillRect(sx, sy, sz, sz);
    }
  }
  ctx.globalAlpha = 1;

  for (let i = 0; i < 160; i++) {
    const sx = padX + rng() * Math.max(10, w - padX * 2);
    const sy = padY + rng() * Math.max(10, h - padY * 2);
    ctx.fillStyle = 'rgba(126, 181, 228, 0.14)';
    ctx.fillRect(sx, sy, 1.5 + rng() * 2.5, 1.5 + rng() * 2.5);
  }
}

function drawCardPaper(
  canvas: HTMLCanvasElement,
  seed: number,
  tintRgba: string,
  scribbleColor: string
) {
  const setup = setupCanvas(canvas);
  if (!setup) return;
  const { ctx, w, h } = setup;
  const rng = createRng(seed);
  const pad = Math.min(14, Math.floor(Math.min(w, h) * 0.12));

  drawWobblyRectPath(ctx, pad, pad, w - pad * 2, h - pad * 2, 20, rng, 4.8);
  ctx.fillStyle = 'rgba(255, 252, 244, 0.94)';
  ctx.fill();

  ctx.save();
  ctx.clip();

  const washGrad = ctx.createRadialGradient(
    w * 0.8,
    h * 0.8,
    12,
    w * 0.72,
    h * 0.72,
    Math.max(w, h) * 0.72
  );
  washGrad.addColorStop(0, tintRgba);
  washGrad.addColorStop(1, 'rgba(255, 252, 244, 0)');
  ctx.fillStyle = washGrad;
  ctx.fillRect(0, 0, w, h);

  for (let i = 0; i < 6; i++) {
    const x1 = w - 95 + i * 14 + (rng() - 0.5) * 8;
    const y1 = pad + 4 + (rng() - 0.5) * 6;
    const x2 = w - 16 + (rng() - 0.5) * 8;
    const y2 = pad + 42 + i * 11 + (rng() - 0.5) * 8;
    drawChalkStroke(ctx, x1, y1, x2, y2, scribbleColor, 5, rng, 0.5);
  }

  const speckCount = Math.min(200, Math.max(40, Math.floor((w * h) / 700)));
  for (let i = 0; i < speckCount; i++) {
    ctx.fillStyle = rng() > 0.5 ? 'rgba(126, 181, 228, 0.11)' : 'rgba(90, 78, 62, 0.05)';
    ctx.fillRect(
      pad + rng() * Math.max(10, w - pad * 2),
      pad + rng() * Math.max(10, h - pad * 2),
      1.5 + rng() * 2.2,
      1.5 + rng() * 2.2
    );
  }
  ctx.restore();

  const edgePts = drawWobblyRectPath(
    ctx,
    pad + 2,
    pad + 2,
    w - pad * 2 - 4,
    h - pad * 2 - 3,
    18,
    createRng(seed + 77),
    4.2
  );
  for (let i = 0; i < edgePts.length; i++) {
    const p1 = edgePts[i];
    const p2 = edgePts[(i + 1) % edgePts.length];
    drawChalkStroke(ctx, p1[0], p1[1], p2[0], p2[1], 'rgba(55, 49, 43, 0.65)', 3.1, rng, 0.82);
  }

  ctx.fillStyle = '#FFFDF8';
  for (let i = 0; i < 70; i++) {
    const p = edgePts[Math.floor(rng() * edgePts.length)];
    ctx.globalAlpha = 0.25 + rng() * 0.45;
    ctx.fillRect(p[0] + (rng() - 0.5) * 10, p[1] + (rng() - 0.5) * 10, 2.1, 2.1);
  }
  ctx.globalAlpha = 1;
}

type CrayonBtnVariant = 'cream' | 'blue' | 'green' | 'amber' | 'lilac' | 'coral' | 'yellow';

const CRAYON_BTN_PALETTES: Record<CrayonBtnVariant, { fill: string; stroke: string; grain: string }> = {
  cream: { fill: '#F8EFE0', stroke: '#3E3730', grain: 'rgba(130, 105, 75, 0.08)' },
  blue: { fill: '#2E6F9E', stroke: '#1D4B6D', grain: 'rgba(255, 255, 255, 0.12)' },
  green: { fill: '#7AD46B', stroke: '#2E7A26', grain: 'rgba(255, 255, 255, 0.14)' },
  amber: { fill: '#F8B96B', stroke: '#9C4E12', grain: 'rgba(255, 255, 255, 0.14)' },
  lilac: { fill: '#DFC8F5', stroke: '#7E43A8', grain: 'rgba(126, 67, 168, 0.08)' },
  coral: { fill: '#FFB088', stroke: '#C8501C', grain: 'rgba(200, 80, 28, 0.09)' },
  yellow: { fill: '#FCE896', stroke: '#C89B22', grain: 'rgba(200, 155, 34, 0.09)' }
};

function drawCrayonButton(
  canvas: HTMLCanvasElement,
  seed: number,
  styleType: CrayonBtnVariant,
  progress = 0
) {
  const setup = setupCanvas(canvas);
  if (!setup) return;
  const { ctx, w, h } = setup;
  const rng = createRng(seed);
  const pad = 7;

  const palette = CRAYON_BTN_PALETTES[styleType] ?? CRAYON_BTN_PALETTES.cream;

  drawWobblyRectPath(ctx, pad, pad, w - pad * 2, h - pad * 2, 15, rng, 3.6);
  ctx.fillStyle = palette.fill;
  ctx.fill();

  ctx.save();
  ctx.clip();
  for (let i = 0; i < 80; i++) {
    ctx.fillStyle = palette.grain;
    ctx.fillRect(
      pad + rng() * Math.max(10, w - pad * 2),
      pad + rng() * Math.max(10, h - pad * 2),
      2 + rng() * 3,
      1.5 + rng() * 2
    );
  }

  if (progress > 0) {
    const fillW = (w - pad * 2) * progress;
    for (let x = pad; x < pad + fillW; x += 6) {
      drawChalkStroke(ctx, x, pad, x + 5, h - pad, '#7AD46B', 9, rng, 0.65);
    }
  }
  ctx.restore();

  const pts = drawWobblyRectPath(
    ctx,
    pad + 2,
    pad + 1.5,
    w - pad * 2 - 3,
    h - pad * 2 - 2,
    14,
    createRng(seed + 19),
    3.2
  );
  for (let i = 0; i < pts.length; i++) {
    const p1 = pts[i];
    const p2 = pts[(i + 1) % pts.length];
    drawChalkStroke(ctx, p1[0], p1[1], p2[0], p2[1], palette.stroke, 2.7, rng, 0.85);
  }
}

function drawCrayonCircleBadge(canvas: HTMLCanvasElement, seed: number, color: string) {
  const setup = setupCanvas(canvas);
  if (!setup) return;
  const { ctx, w, h } = setup;
  const rng = createRng(seed);
  const cx = w / 2;
  const cy = h / 2;
  const r = Math.min(w, h) * 0.39;

  ctx.fillStyle = 'rgba(255, 253, 248, 0.96)';
  ctx.beginPath();
  ctx.arc(cx, cy, r - 1, 0, Math.PI * 2);
  ctx.fill();

  const segs = 26;
  for (let pass = 0; pass < 2; pass++) {
    for (let i = 0; i < segs; i++) {
      const a1 = (i / segs) * Math.PI * 2;
      const a2 = ((i + 1) / segs) * Math.PI * 2;
      const r1 = r + (rng() - 0.5) * 4.2;
      const r2 = r + (rng() - 0.5) * 4.2;
      drawChalkStroke(
        ctx,
        cx + Math.cos(a1) * r1,
        cy + Math.sin(a1) * r1,
        cx + Math.cos(a2) * r2,
        cy + Math.sin(a2) * r2,
        color,
        5.2,
        rng,
        0.95
      );
    }
  }
}

function useCanvasRedraw(
  ref: React.RefObject<HTMLCanvasElement | null>,
  draw: (canvas: HTMLCanvasElement) => void
) {
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    let rafId = 0;
    const scheduleDraw = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        if (ref.current) draw(ref.current);
      });
    };

    scheduleDraw();

    const observer = new ResizeObserver(scheduleDraw);
    observer.observe(canvas);
    window.addEventListener('resize', scheduleDraw);

    if (document.fonts && document.fonts.ready) {
      void document.fonts.ready.then(scheduleDraw);
    }

    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener('resize', scheduleDraw);
    };
  }, [ref, draw]);
}

function getAutoCardColors(el: HTMLElement): { tintRgba: string; scribbleColor: string } {
  const cls = el.className || '';
  if (cls.includes('bg-mint')) {
    return { tintRgba: 'rgba(116, 198, 110, 0.28)', scribbleColor: 'rgba(69, 168, 71, 0.28)' };
  }
  if (cls.includes('bg-yellow')) {
    return { tintRgba: 'rgba(247, 219, 98, 0.32)', scribbleColor: 'rgba(200, 155, 34, 0.28)' };
  }
  if (cls.includes('bg-pink')) {
    return { tintRgba: 'rgba(242, 140, 160, 0.28)', scribbleColor: 'rgba(224, 62, 54, 0.25)' };
  }
  if (cls.includes('bg-sky-pastel')) {
    return { tintRgba: 'rgba(126, 181, 228, 0.28)', scribbleColor: 'rgba(46, 111, 158, 0.25)' };
  }
  return { tintRgba: 'rgba(246, 195, 78, 0.16)', scribbleColor: 'rgba(46, 111, 158, 0.2)' };
}

function getAutoBtnVariant(el: HTMLElement): CrayonBtnVariant {
  const cls = el.className || '';
  if (cls.includes('btn-geo-inactive')) return 'cream';
  if (cls.includes('btn-geo-solid')) return 'blue';
  if (cls.includes('btn-geo-faces')) return 'lilac';
  if (cls.includes('btn-geo-edges')) return 'coral';
  if (cls.includes('btn-geo-vertices')) return 'yellow';
  if (cls.includes('is-active') || cls.includes('bg-mint-active')) return 'green';
  if (cls.includes('bg-deep-blue') || cls.includes('bg-hud-blue') || cls.includes('hud-deck') || cls.includes('hud-slot')) {
    return 'blue';
  }
  if (cls.includes('bg-amber')) return 'amber';
  return 'cream';
}

function setupCanvasWithSize(canvas: HTMLCanvasElement, cssW: number, cssH: number) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = Math.max(10, Math.round(cssW));
  const h = Math.max(10, Math.round(cssH));
  canvas.style.width = `${w}px`;
  canvas.style.height = `${h}px`;
  if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
  }
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);
  return { ctx, w, h };
}

function drawCardPaperSized(
  canvas: HTMLCanvasElement,
  cssW: number,
  cssH: number,
  seed: number,
  tintRgba: string,
  scribbleColor: string
) {
  const setup = setupCanvasWithSize(canvas, cssW, cssH);
  if (!setup) return;
  const { ctx, w, h } = setup;
  const rng = createRng(seed);
  const pad = Math.min(14, Math.floor(Math.min(w, h) * 0.12));

  drawWobblyRectPath(ctx, pad, pad, w - pad * 2, h - pad * 2, 20, rng, 4.8);
  ctx.fillStyle = 'rgba(255, 252, 244, 0.94)';
  ctx.fill();

  ctx.save();
  ctx.clip();

  const washGrad = ctx.createRadialGradient(
    w * 0.8,
    h * 0.8,
    12,
    w * 0.72,
    h * 0.72,
    Math.max(w, h) * 0.72
  );
  washGrad.addColorStop(0, tintRgba);
  washGrad.addColorStop(1, 'rgba(255, 252, 244, 0)');
  ctx.fillStyle = washGrad;
  ctx.fillRect(0, 0, w, h);

  for (let i = 0; i < 6; i++) {
    const x1 = w - 95 + i * 14 + (rng() - 0.5) * 8;
    const y1 = pad + 4 + (rng() - 0.5) * 6;
    const x2 = w - 16 + (rng() - 0.5) * 8;
    const y2 = pad + 42 + i * 11 + (rng() - 0.5) * 8;
    drawChalkStroke(ctx, x1, y1, x2, y2, scribbleColor, 5, rng, 0.5);
  }

  const speckCount = Math.min(200, Math.max(40, Math.floor((w * h) / 700)));
  for (let i = 0; i < speckCount; i++) {
    ctx.fillStyle = rng() > 0.5 ? 'rgba(126, 181, 228, 0.11)' : 'rgba(90, 78, 62, 0.05)';
    ctx.fillRect(
      pad + rng() * Math.max(10, w - pad * 2),
      pad + rng() * Math.max(10, h - pad * 2),
      1.5 + rng() * 2.2,
      1.5 + rng() * 2.2
    );
  }
  ctx.restore();

  const edgePts = drawWobblyRectPath(
    ctx,
    pad + 2,
    pad + 2,
    w - pad * 2 - 4,
    h - pad * 2 - 3,
    18,
    createRng(seed + 77),
    4.2
  );
  for (let i = 0; i < edgePts.length; i++) {
    const p1 = edgePts[i];
    const p2 = edgePts[(i + 1) % edgePts.length];
    drawChalkStroke(ctx, p1[0], p1[1], p2[0], p2[1], 'rgba(55, 49, 43, 0.65)', 3.1, rng, 0.82);
  }

  ctx.fillStyle = '#FFFDF8';
  for (let i = 0; i < 70; i++) {
    const p = edgePts[Math.floor(rng() * edgePts.length)];
    ctx.globalAlpha = 0.25 + rng() * 0.45;
    ctx.fillRect(p[0] + (rng() - 0.5) * 10, p[1] + (rng() - 0.5) * 10, 2.1, 2.1);
  }
  ctx.globalAlpha = 1;
}

function drawCrayonButtonSized(
  canvas: HTMLCanvasElement,
  cssW: number,
  cssH: number,
  seed: number,
  styleType: CrayonBtnVariant
) {
  const setup = setupCanvasWithSize(canvas, cssW, cssH);
  if (!setup) return;
  const { ctx, w, h } = setup;
  const rng = createRng(seed);
  const pad = 7;

  const palette = CRAYON_BTN_PALETTES[styleType] ?? CRAYON_BTN_PALETTES.cream;

  drawWobblyRectPath(ctx, pad, pad, w - pad * 2, h - pad * 2, 15, rng, 3.4);
  ctx.fillStyle = palette.fill;
  ctx.fill();

  ctx.save();
  ctx.clip();
  for (let i = 0; i < 70; i++) {
    ctx.fillStyle = palette.grain;
    ctx.fillRect(
      pad + rng() * Math.max(10, w - pad * 2),
      pad + rng() * Math.max(10, h - pad * 2),
      2 + rng() * 3,
      1.5 + rng() * 2
    );
  }
  ctx.restore();

  const pts = drawWobblyRectPath(
    ctx,
    pad + 2,
    pad + 1.5,
    w - pad * 2 - 3,
    h - pad * 2 - 2,
    14,
    createRng(seed + 19),
    3.0
  );
  for (let i = 0; i < pts.length; i++) {
    const p1 = pts[i];
    const p2 = pts[(i + 1) % pts.length];
    drawChalkStroke(ctx, p1[0], p1[1], p2[0], p2[1], palette.stroke, 2.6, rng, 0.85);
  }
}

function CartoonSurfaceObserver() {
  useEffect(() => {
    let seedCounter = 2000;
    const decorated = new WeakMap<
      HTMLElement,
      { canvas: HTMLCanvasElement; seed: number; kind: 'card' | 'btn'; lastKey: string }
    >();

    function paintElement(
      el: HTMLElement,
      meta: { canvas: HTMLCanvasElement; seed: number; kind: 'card' | 'btn'; lastKey: string }
    ) {
      const style = window.getComputedStyle(el);
      if (style.visibility === 'hidden' || style.display === 'none') return;
      const elW = Math.round(el.offsetWidth);
      const elH = Math.round(el.offsetHeight);
      if (elW < 12 || elH < 12) return;

      const toneKey = meta.kind === 'card' ? getAutoCardColors(el).tintRgba : getAutoBtnVariant(el);
      const nextKey = `${elW}x${elH}:${toneKey}`;
      if (meta.lastKey === nextKey) return;
      meta.lastKey = nextKey;

      if (meta.kind === 'card') {
        const { tintRgba, scribbleColor } = getAutoCardColors(el);
        drawCardPaperSized(meta.canvas, elW + 20, elH + 20, meta.seed, tintRgba, scribbleColor);
      } else {
        const variant = getAutoBtnVariant(el);
        drawCrayonButtonSized(meta.canvas, elW + 16, elH + 12, meta.seed, variant);
      }
    }

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const el = entry.target as HTMLElement;
        const meta = decorated.get(el);
        if (!meta) continue;
        paintElement(el, meta);
      }
    });

    function syncAll() {
      const targets = document.querySelectorAll<HTMLElement>('.card-tactile, .btn-pill, .hud-deck, .hud-slot');
      targets.forEach((el) => {
        if (el.classList.contains('cartoon-module-card') || el.classList.contains('cartoon-crayon-btn')) return;

        const isCard = el.classList.contains('card-tactile');
        if (isCard && el.parentElement?.closest('.card-tactile')) {
          const prev = decorated.get(el);
          if (prev) {
            prev.canvas.remove();
            decorated.delete(el);
            el.classList.remove('cartoon-decorated');
            el.removeAttribute('data-cartoon-decorated');
            resizeObserver.unobserve(el);
          }
          return;
        }

        const existing = decorated.get(el);
        if (existing) {
          if (!el.classList.contains('cartoon-decorated')) {
            el.classList.add('cartoon-decorated');
          }
          if (el.getAttribute('data-cartoon-decorated') !== 'true') {
            el.setAttribute('data-cartoon-decorated', 'true');
          }
          if (!el.contains(existing.canvas)) {
            el.prepend(existing.canvas);
          }
          paintElement(el, existing);
          return;
        }

        const canvas = document.createElement('canvas');
        canvas.setAttribute('data-cartoon-auto', 'true');
        canvas.setAttribute('aria-hidden', 'true');
        canvas.className = isCard ? 'cartoon-auto-canvas cartoon-auto-card' : 'cartoon-auto-canvas cartoon-auto-btn';
        canvas.style.position = 'absolute';
        canvas.style.pointerEvents = 'none';
        canvas.style.zIndex = '-1';
        canvas.style.left = isCard ? '-10px' : '-8px';
        canvas.style.top = isCard ? '-10px' : '-6px';
        canvas.style.width = '0px';
        canvas.style.height = '0px';

        el.classList.add('cartoon-decorated');
        el.setAttribute('data-cartoon-decorated', 'true');
        el.prepend(canvas);

        const meta = {
          canvas,
          seed: ++seedCounter,
          kind: (isCard ? 'card' : 'btn') as 'card' | 'btn',
          lastKey: ''
        };
        decorated.set(el, meta);
        resizeObserver.observe(el);
        paintElement(el, meta);
      });
    }

    let rafId = 0;
    const scheduleSync = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(syncAll);
    };

    scheduleSync();

    const mutationObserver = new MutationObserver(scheduleSync);
    mutationObserver.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['class']
    });

    window.addEventListener('resize', scheduleSync);

    return () => {
      cancelAnimationFrame(rafId);
      mutationObserver.disconnect();
      resizeObserver.disconnect();
      window.removeEventListener('resize', scheduleSync);
      document.querySelectorAll('canvas[data-cartoon-auto="true"]').forEach((c) => c.remove());
      document.querySelectorAll('.cartoon-decorated, [data-cartoon-decorated="true"]').forEach((el) => {
        el.classList.remove('cartoon-decorated');
        el.removeAttribute('data-cartoon-decorated');
      });
    };
  }, []);

  return null;
}

export function CartoonBackdrop() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useCanvasRedraw(canvasRef, drawSkyAndMeadow);

  return (
    <>
      <svg width="0" height="0" style={{ position: 'absolute', pointerEvents: 'none' }} aria-hidden="true">
        <defs>
          <filter id="crayon-rough" x="-15%" y="-15%" width="130%" height="130%">
            <feTurbulence type="fractalNoise" baseFrequency="0.065" numOctaves={3} result="noise" seed={7} />
            <feDisplacementMap in="SourceGraphic" in2="noise" scale={3.2} xChannelSelector="R" yChannelSelector="G" />
          </filter>
          <filter id="crayon-text" x="-5%" y="-10%" width="110%" height="120%">
            <feTurbulence type="fractalNoise" baseFrequency="0.09" numOctaves={2} result="noise" seed={11} />
            <feDisplacementMap in="SourceGraphic" in2="noise" scale={1.6} xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </defs>
      </svg>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="cartoon-sky-canvas fixed inset-0 w-full h-full pointer-events-none z-0 block"
      />
      <CartoonSurfaceObserver />
    </>
  );
}

function drawScribbleModalBox(canvas: HTMLCanvasElement, seed: number) {
  const setup = setupCanvas(canvas);
  if (!setup) return;
  const { ctx, w, h } = setup;
  const rng = createRng(seed);
  const pad = 10;
  const x0 = pad;
  const y0 = pad;
  const x1 = w - pad;
  const y1 = h - pad;

  ctx.fillStyle = '#FFFDF7';
  ctx.fillRect(x0, y0, x1 - x0, y1 - y0);

  const speckCount = Math.min(180, Math.max(40, Math.floor((w * h) / 1400)));
  for (let i = 0; i < speckCount; i++) {
    ctx.fillStyle = rng() > 0.5 ? 'rgba(126, 181, 228, 0.08)' : 'rgba(90, 78, 62, 0.04)';
    ctx.fillRect(
      x0 + rng() * Math.max(10, x1 - x0),
      y0 + rng() * Math.max(10, y1 - y0),
      1.6 + rng() * 1.8,
      1.6 + rng() * 1.8
    );
  }

  const edges: Array<[number, number, number, number]> = [
    [x0 - 4, y0, x1 + 4, y0],
    [x1, y0 - 4, x1, y1 + 4],
    [x1 + 4, y1, x0 - 4, y1],
    [x0, y1 + 4, x0, y0 - 4]
  ];

  for (let pass = 0; pass < 2; pass++) {
    for (const [ax, ay, bx, by] of edges) {
      const steps = Math.max(6, Math.round(Math.hypot(bx - ax, by - ay) / 56));
      let px = ax + (rng() - 0.5) * 2.4;
      let py = ay + (rng() - 0.5) * 2.4;
      for (let s = 1; s <= steps; s++) {
        const t = s / steps;
        const nx = ax + (bx - ax) * t + (rng() - 0.5) * (pass === 0 ? 2.6 : 3.4);
        const ny = ay + (by - ay) * t + (rng() - 0.5) * (pass === 0 ? 2.6 : 3.4);
        drawChalkStroke(
          ctx,
          px,
          py,
          nx,
          ny,
          pass === 0 ? 'rgba(45, 42, 38, 0.88)' : 'rgba(62, 55, 48, 0.45)',
          pass === 0 ? 3.2 : 2.1,
          rng,
          pass === 0 ? 0.9 : 0.65
        );
        px = nx;
        py = ny;
      }
    }
  }
}

export function CartoonScribbleModalBox({
  seed = 888,
  className = '',
  children
}: {
  seed?: number;
  className?: string;
  children: React.ReactNode;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useCanvasRedraw(canvasRef, (canvas) => drawScribbleModalBox(canvas, seed));

  return (
    <div className={`relative rounded-none shadow-xl ${className}`}>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="absolute -inset-[10px] w-[calc(100%+20px)] h-[calc(100%+20px)] pointer-events-none z-0"
      />
      <div className="relative z-10">{children}</div>
    </div>
  );
}

export function CartoonCloudBox({
  seed = 777,
  className = '',
  children
}: {
  seed?: number;
  className?: string;
  children: React.ReactNode;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useCanvasRedraw(canvasRef, (canvas) => drawChalkCloud(canvas, seed));

  return (
    <div className={`relative ${className}`}>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="absolute -inset-x-[22px] -inset-y-[18px] w-[calc(100%+44px)] h-[calc(100%+36px)] pointer-events-none z-0"
      />
      <div className="relative z-10">{children}</div>
    </div>
  );
}

export function CartoonPaperCard({
  seed,
  tintRgba,
  scribbleColor,
  tilt = '0deg',
  onClick,
  className = '',
  children
}: {
  seed: number;
  tintRgba: string;
  scribbleColor: string;
  tilt?: string;
  onClick?: () => void;
  className?: string;
  children: React.ReactNode;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useCanvasRedraw(canvasRef, (canvas) => drawCardPaper(canvas, seed, tintRgba, scribbleColor));

  return (
    <button
      type="button"
      onClick={onClick}
      style={{ '--tilt': tilt } as React.CSSProperties}
      className={`cartoon-module-card ${className}`}
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="absolute -inset-[12px] w-[calc(100%+24px)] h-[calc(100%+24px)] pointer-events-none z-0"
      />
      {children}
    </button>
  );
}

export function CartoonCrayonButton({
  seed,
  variant = 'cream',
  progress = 0,
  href,
  onClick,
  onPointerDown,
  onPointerUp,
  onPointerLeave,
  onPointerCancel,
  onTouchStart,
  onTouchEnd,
  onTouchCancel,
  onContextMenu,
  onKeyDown,
  onKeyUp,
  onBlur,
  style,
  className = '',
  children
}: {
  seed: number;
  variant?: CrayonBtnVariant;
  progress?: number;
  href?: string;
  onClick?: () => void;
  onPointerDown?: React.PointerEventHandler<HTMLButtonElement>;
  onPointerUp?: React.PointerEventHandler<HTMLButtonElement>;
  onPointerLeave?: React.PointerEventHandler<HTMLButtonElement>;
  onPointerCancel?: React.PointerEventHandler<HTMLButtonElement>;
  onTouchStart?: React.TouchEventHandler<HTMLButtonElement>;
  onTouchEnd?: React.TouchEventHandler<HTMLButtonElement>;
  onTouchCancel?: React.TouchEventHandler<HTMLButtonElement>;
  onContextMenu?: React.MouseEventHandler<HTMLButtonElement>;
  onKeyDown?: React.KeyboardEventHandler<HTMLButtonElement>;
  onKeyUp?: React.KeyboardEventHandler<HTMLButtonElement>;
  onBlur?: React.FocusEventHandler<HTMLButtonElement>;
  style?: React.CSSProperties;
  className?: string;
  children: React.ReactNode;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let rafId = 0;
    const scheduleDraw = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        if (canvasRef.current) drawCrayonButton(canvasRef.current, seed, variant, progress);
      });
    };
    scheduleDraw();
    const observer = new ResizeObserver(scheduleDraw);
    observer.observe(canvas);
    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
    };
  }, [seed, variant, progress]);

  const textClass = variant === 'blue' ? 'text-[#FFFDF8]' : 'text-[#2D2A26]';
  const sharedClass = `cartoon-crayon-btn ${textClass} ${className}`;

  if (href) {
    return (
      <a href={href} className={`${sharedClass} no-underline`}>
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="absolute -inset-x-[8px] -inset-y-[6px] w-[calc(100%+16px)] h-[calc(100%+12px)] pointer-events-none z-0"
        />
        <span className="relative z-10 inline-flex items-center gap-2">{children}</span>
      </a>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
      onPointerLeave={onPointerLeave}
      onPointerCancel={onPointerCancel}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
      onTouchCancel={onTouchCancel}
      onContextMenu={onContextMenu}
      onKeyDown={onKeyDown}
      onKeyUp={onKeyUp}
      onBlur={onBlur}
      style={style}
      className={sharedClass}
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="absolute -inset-x-[8px] -inset-y-[6px] w-[calc(100%+16px)] h-[calc(100%+12px)] pointer-events-none z-0"
      />
      <span className="relative z-10 inline-flex items-center gap-2">{children}</span>
    </button>
  );
}

export function CartoonBadgeCircle({
  seed,
  color,
  className = 'w-[4.5rem] h-[4.5rem]',
  textClassName = 'text-[2.45rem]',
  children
}: {
  seed: number;
  color: string;
  className?: string;
  textClassName?: string;
  children: React.ReactNode;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useCanvasRedraw(canvasRef, (canvas) => drawCrayonCircleBadge(canvas, seed, color));

  return (
    <div className={`relative inline-flex items-center justify-center shrink-0 ${className}`}>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="absolute -inset-[5px] w-[calc(100%+10px)] h-[calc(100%+10px)] pointer-events-none z-0"
      />
      <span className={`relative z-10 font-crayon leading-none ${textClassName}`} style={{ color }}>
        {children}
      </span>
    </div>
  );
}
