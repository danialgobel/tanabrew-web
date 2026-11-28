/**
 * Elastic spring wave physics engine — Huckleberry-style.
 *
 * Five control points fixed on the X axis. Scroll velocity excites a Gaussian
 * impulse at the center; when scroll stops, underdamped spring physics brings
 * the wave smoothly back to flat.
 */

export const POINT_COUNT = 5;
const VISCOSITY = 9;
const DAMPING = 0.085;
const MAX_FORCE = 26;
const MIN_FORCE = 8;
const MAX_DISPLACEMENT_BASE = 46;

function gaussianWeight(i: number, center: number, sigma = 1.55): number {
  return Math.exp(-((i - center) ** 2) / (2 * sigma ** 2));
}

export interface WavePoint {
  y: number;
  vy: number;
}

export type WaveState = WavePoint[];

export function createWaveState(): WaveState {
  return Array.from({ length: POINT_COUNT }, () => ({ y: 0, vy: 0 }));
}

export function applyScrollImpulse(
  state: WaveState,
  scrollVelocity: number,
  scale: number
): void {
  if (Math.abs(scrollVelocity) < 0.5) return;

  const forceMag = Math.min(
    MAX_FORCE,
    Math.max(MIN_FORCE, Math.abs(scrollVelocity) / 45)
  );
  const force = -Math.sign(scrollVelocity) * forceMag * scale;

  const center = (POINT_COUNT - 1) / 2;
  for (let i = 0; i < POINT_COUNT; i++) {
    state[i].vy += force * gaussianWeight(i, center);
  }
}

export function stepPhysics(state: WaveState, dt: number, scale: number): boolean {
  const maxDisp = MAX_DISPLACEMENT_BASE * scale;
  let moving = false;

  for (let i = 0; i < POINT_COUNT; i++) {
    const pt = state[i];
    const springF = -VISCOSITY * pt.y;
    const dampF = -DAMPING * pt.vy;

    pt.vy += (springF + dampF) * dt;
    pt.y += pt.vy * dt;
    pt.y = Math.max(-maxDisp, Math.min(maxDisp, pt.y));

    if (Math.abs(pt.y) > 0.15 || Math.abs(pt.vy) > 0.15) moving = true;
  }

  return moving;
}

export function buildPathD(
  state: WaveState,
  baseY: number,
  svgH: number,
  svgW = 400
): string {
  const xs = state.map((_, i) => (i / (POINT_COUNT - 1)) * svgW);
  const ys = state.map((pt) => baseY + pt.y);

  let d = `M 0 ${svgH} L 0 ${ys[0]}`;
  for (let i = 0; i < POINT_COUNT - 1; i++) {
    const cpX = (xs[i] + xs[i + 1]) / 2;
    d += ` C ${cpX} ${ys[i]}, ${cpX} ${ys[i + 1]}, ${xs[i + 1]} ${ys[i + 1]}`;
  }
  d += ` L ${svgW} ${svgH} Z`;
  return d;
}
