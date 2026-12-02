import type React from 'react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useSensory } from '../../context/SensoryContext';
import {
  buildNumberTraceExercise,
  buildPartialSvgPath,
  type SampledStroke
} from '../../lib/numberTracePaths';
import { playSliderTickSound, playUiSound, resetSliderTickState } from '../../lib/uiSounds';
import { CelebrationBunnyPeek } from '../hud/CelebrationBunnyPeek';

interface NumberTracingActivityProps {
  faseId: string;
  round: number;
  sessionSeed?: number;
  onHint: (msg: string) => void;
  onRoundComplete: () => void;
}

const HIT_RADIUS = 32;
const LOOKAHEAD_DOTS = 3;

export function NumberTracingActivity({
  faseId,
  round,
  sessionSeed = 1,
  onHint,
  onRoundComplete
}: NumberTracingActivityProps) {
  const { prefs } = useSensory();
  const exercise = useMemo(
    () => buildNumberTraceExercise(faseId, round, sessionSeed),
    [faseId, round, sessionSeed]
  );

  const flatStrokes = useMemo<SampledStroke[]>(
    () => exercise.digits.flatMap((d) => d.strokes),
    [exercise.digits]
  );

  const [activeStrokeIdx, setActiveStrokeIdx] = useState(0);
  const [reachedDotIdx, setReachedDotIdx] = useState(-1);
  const [isDrawing, setIsDrawing] = useState(false);

  const svgRef = useRef<SVGSVGElement | null>(null);
  const activePointerIdRef = useRef<number | null>(null);

  const isSolved = activeStrokeIdx >= flatStrokes.length;

  useEffect(() => {
    setActiveStrokeIdx(0);
    setReachedDotIdx(-1);
    setIsDrawing(false);
    activePointerIdRef.current = null;
    resetSliderTickState();
    onHint('');
  }, [faseId, round, sessionSeed, onHint]);

  function clientToSvgPoint(clientX: number, clientY: number): { x: number; y: number } | null {
    const svg = svgRef.current;
    if (!svg) return null;
    const ctm = svg.getScreenCTM();
    if (!ctm) return null;
    const pt = svg.createSVGPoint();
    pt.x = clientX;
    pt.y = clientY;
    const local = pt.matrixTransform(ctm.inverse());
    return { x: local.x, y: local.y };
  }

  function advanceTraceAtPoint(svgX: number, svgY: number) {
    if (isSolved) return;
    const stroke = flatStrokes[activeStrokeIdx];
    if (!stroke) return;

    const startSearch = reachedDotIdx < 0 ? 0 : reachedDotIdx + 1;
    const maxSearch = Math.min(
      stroke.dots.length - 1,
      reachedDotIdx < 0 ? 1 : reachedDotIdx + LOOKAHEAD_DOTS
    );

    let bestDotIdx = -1;
    let bestDist = Infinity;

    for (let i = startSearch; i <= maxSearch; i += 1) {
      const dot = stroke.dots[i];
      const dist = Math.hypot(svgX - dot.x, svgY - dot.y);
      if (dist <= HIT_RADIUS && dist < bestDist) {
        bestDist = dist;
        bestDotIdx = i;
      }
    }

    if (bestDotIdx < 0) return;

    if (bestDotIdx >= stroke.dots.length - 1) {
      playUiSound('slotPlace');
      resetSliderTickState();
      setActiveStrokeIdx((prev) => prev + 1);
      setReachedDotIdx(-1);
      onHint('');
      return;
    }

    setReachedDotIdx(bestDotIdx);
    playSliderTickSound(bestDotIdx / Math.max(1, stroke.dots.length - 1));
    onHint('');
  }

  function handlePointerDown(e: React.PointerEvent<SVGSVGElement>) {
    if (isSolved || e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    activePointerIdRef.current = e.pointerId;
    setIsDrawing(true);
    const local = clientToSvgPoint(e.clientX, e.clientY);
    if (local) {
      advanceTraceAtPoint(local.x, local.y);
    }
  }

  function handlePointerMove(e: React.PointerEvent<SVGSVGElement>) {
    if (isSolved || !isDrawing || activePointerIdRef.current !== e.pointerId) return;
    e.preventDefault();
    const local = clientToSvgPoint(e.clientX, e.clientY);
    if (local) {
      advanceTraceAtPoint(local.x, local.y);
    }
  }

  function handlePointerEnd(e: React.PointerEvent<SVGSVGElement>) {
    if (activePointerIdRef.current !== e.pointerId) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    activePointerIdRef.current = null;
    setIsDrawing(false);
  }

  function handleKeyboardAdvance(e: React.KeyboardEvent<SVGSVGElement>) {
    if (isSolved) return;
    if (e.key !== 'Enter' && e.key !== ' ') return;
    e.preventDefault();
    const stroke = flatStrokes[activeStrokeIdx];
    if (!stroke) return;
    const nextDot = reachedDotIdx + 2;
    if (nextDot >= stroke.dots.length - 1) {
      playUiSound('slotPlace');
      setActiveStrokeIdx((prev) => prev + 1);
      setReachedDotIdx(-1);
    } else {
      setReachedDotIdx(nextDot);
      playSliderTickSound(nextDot / Math.max(1, stroke.dots.length - 1));
    }
  }

  const isTwoDigits = exercise.digits.length >= 2;
  const outlineColor = prefs.highContrast ? '#1D222B' : '#3E444E';
  const trackFillColor = prefs.highContrast ? '#FAF7F2' : '#FAF7F2';
  const tracedFillColor = prefs.highContrast ? '#1D222B' : '#3E444E';
  const dotColor = prefs.highContrast ? '#249E5A' : '#42C77A';
  const completedDotColor = prefs.highContrast ? '#5EE094' : '#65DC96';

  return (
    <div className="flex flex-col justify-between gap-2 flex-1 min-h-0">
      <div className="flex-1 min-h-0 flex flex-col items-center justify-center py-1 px-2">
        <section
          aria-label={`Desenhar o número ${exercise.value}`}
          className={`w-full ${
            isTwoDigits ? 'max-w-2xl' : 'max-w-lg'
          } bg-cream border-[3px] border-b-[5px] border-ink/75 rounded-[1.75rem] px-4 py-4 sm:px-8 sm:py-6 shadow-md flex flex-col items-center justify-center`}
        >
          <svg
            ref={svgRef}
            role="application"
            tabIndex={0}
            aria-label={`Área de traçado do número ${exercise.value}. Passe o dedo pelos pontinhos verdes para desenhar.`}
            viewBox={`0 0 ${exercise.viewBoxWidth} ${exercise.viewBoxHeight}`}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerEnd}
            onPointerCancel={handlePointerEnd}
            onKeyDown={handleKeyboardAdvance}
            style={{ touchAction: 'none' }}
            className={`w-full ${
              isTwoDigits
                ? 'max-w-[26rem] sm:max-w-[32rem] max-h-[48vh] sm:max-h-[54vh]'
                : 'max-w-[16rem] sm:max-w-[20rem] max-h-[48vh] sm:max-h-[54vh]'
            } h-auto select-none cursor-crosshair focus-visible:outline-none`}
          >
            {flatStrokes.map((stroke, strokeIdx) => (
              <path
                key={`outer-${strokeIdx}`}
                d={stroke.svgPath}
                fill="none"
                stroke={outlineColor}
                strokeWidth={36}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            ))}

            {flatStrokes.map((stroke, strokeIdx) => (
              <path
                key={`inner-${strokeIdx}`}
                d={stroke.svgPath}
                fill="none"
                stroke={trackFillColor}
                strokeWidth={24}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            ))}

            {flatStrokes.map((stroke, strokeIdx) => {
              if (strokeIdx < activeStrokeIdx) {
                return (
                  <path
                    key={`traced-${strokeIdx}`}
                    d={stroke.svgPath}
                    fill="none"
                    stroke={tracedFillColor}
                    strokeWidth={27}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                );
              }
              if (strokeIdx === activeStrokeIdx && reachedDotIdx >= 0) {
                const targetDist = stroke.dots[reachedDotIdx]?.dist ?? 0;
                const partial = buildPartialSvgPath(stroke, targetDist);
                return (
                  <g key={`traced-${strokeIdx}`}>
                    <circle
                      cx={stroke.dots[0].x}
                      cy={stroke.dots[0].y}
                      r={13.5}
                      fill={tracedFillColor}
                    />
                    {partial && (
                      <path
                        d={partial}
                        fill="none"
                        stroke={tracedFillColor}
                        strokeWidth={27}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    )}
                  </g>
                );
              }
              return null;
            })}

            {flatStrokes.map((stroke, strokeIdx) => {
              const isCompletedStroke = strokeIdx < activeStrokeIdx;
              const isCurrentStroke = strokeIdx === activeStrokeIdx;
              const targetDotIdx = isCurrentStroke ? Math.min(stroke.dots.length - 1, reachedDotIdx + 1) : -1;

              return (
                <g key={`dots-${strokeIdx}`}>
                  {stroke.dots.map((dot, dotIdx) => {
                    const isDotReached =
                      isCompletedStroke || (isCurrentStroke && dotIdx <= reachedDotIdx);
                    const isNextTarget = isCurrentStroke && dotIdx === targetDotIdx;

                    return (
                      <g key={dotIdx}>
                        {isNextTarget && !isSolved && (
                          <circle
                            cx={dot.x}
                            cy={dot.y}
                            r={10.5}
                            fill={dotColor}
                            fillOpacity={0.28}
                            stroke={dotColor}
                            strokeWidth={2}
                            className={prefs.lowSensory ? undefined : 'animate-pulse'}
                          />
                        )}
                        <circle
                          cx={dot.x}
                          cy={dot.y}
                          r={isNextTarget ? 5.6 : 4.5}
                          fill={isDotReached ? completedDotColor : dotColor}
                        />
                      </g>
                    );
                  })}
                </g>
              );
            })}
          </svg>
        </section>
      </div>

      <div className="fixed bottom-0 left-0 right-0 z-20 w-full pointer-events-auto overflow-visible">
        <CelebrationBunnyPeek visible={isSolved} onContinue={onRoundComplete} />
        <div
          className="relative z-10 w-full min-h-[4.25rem] sm:min-h-[5rem] rounded-t-[1.35rem] rounded-b-none px-4 py-3 shadow-xl flex items-center justify-center"
          style={{ backgroundColor: 'var(--deck-navy)' }}
        >
          <div className="inline-flex items-center gap-3 px-5 py-1.5 rounded-full bg-cream text-ink font-extrabold text-base sm:text-lg shadow-sm">
            <span>Número {exercise.value}</span>
            <span aria-hidden="true" className="text-ink-muted">
              •
            </span>
            <span className="text-ink-muted">
              {isSolved
                ? 'Traçado completo'
                : `${Math.min(activeStrokeIdx + 1, flatStrokes.length)} de ${flatStrokes.length}`}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
