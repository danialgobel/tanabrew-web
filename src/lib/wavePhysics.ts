/**
 * Elastic spring wave physics engine — Huckleberry-style.
 *
 * Five control points fixed on the X axis. The Y position of each point is driven
 * by scroll velocity via a Gaussian-weighted spring force. When scroll stops the
 * midpoint oscillates back to flat with underdamped spring physics.
 *
 * Runs in a single RAF loop; caller owns start/stop.
 */

export const POINT_COUNT = 5;
const VISCOSITY = 20;
const DAMPING = 0.1;
const MAX_FORCE = 5;
const MIN_FORCE = 1.5;
const MAX_DISPLACEMENT_BASE = 7.5; // px per unit of wave scale

/** Gaussian weight centred at index `center`. */
function gaussianWeight(i: number, center: number, sigma = 1.6): number {
  return Math.exp(-((i - center) ** 2) / (2 * sigma ** 2));
}

export interface WavePoint {
  y: number;    // current displacement (px)
  vy: number;   // current velocity
}

export type WaveState = WavePoint[];

/** Create a flat (resting) wave state. */
export function createWaveState(): WaveState {
  return Array.from({ length: POINT_COUNT }, () => ({ y: 0, vy: 0 }));
}

/**
 * Apply a scroll impulse to the wave state (mutates in place).
 * @param scrollVelocity  px/s, negative = scroll down, positive = scroll up
 * @param scale           wave visual scale factor (wave amplitude px / MAX_DISPLACEMENT_BASE)
 */
export function applyScrollImpulse(
  state: WaveState,
  scrollVelocity: number,
  scale: number
): void {
  if (Math.abs(scrollVelocity) < 0.5) return;

  const forceMag = Math.min(MAX_FORCE, Math.max(MIN_FORCE, Math.abs(scrollVelocity) / 150));
  // Scroll down (negative vel) → center bows UP (negative Y in SVG), scroll up → bows DOWN
  const force = -Math.sign(scrollVelocity) * forceMag * scale;

  const center = (POINT_COUNT - 1) / 2; // index 2
  for (let i = 0; i < POINT_COUNT; i++) {
    state[i].vy += force * gaussianWeight(i, center);
  }
}

/**
 * Advance physics by `dt` seconds (mutates state in place).
 * Returns true if the wave is still moving (needs another frame).
 */
export function stepPhysics(state: WaveState, dt: number, scale: number): boolean {
  const maxDisp = MAX_DISPLACEMENT_BASE * scale;
  let moving = false;

  for (let i = 0; i < POINT_COUNT; i++) {
    const pt = state[i];

    // Spring force toward y=0
    const springF = -VISCOSITY * pt.y;
    // Damping
    const dampF = -DAMPING * pt.vy;

    pt.vy += (springF + dampF) * dt;
    pt.y += pt.vy * dt;

    // Clamp displacement
    pt.y = Math.max(-maxDisp, Math.min(maxDisp, pt.y));

    if (Math.abs(pt.y) > 0.05 || Math.abs(pt.vy) > 0.05) moving = true;
  }

  return moving;
}

/**
 * Build an SVG `d` path string for a smooth wave through the five control points.
 * X runs from 0% to 100%; Y displacements are added to `baseY`.
 *
 * @param state    current wave point positions
 * @param baseY    "flat" Y coordinate in the SVG viewBox
 * @param svgH     total SVG height
 * @param svgW     total SVG width (100 for percentage viewBox)
 */
export function buildPathD(
  state: WaveState,
  baseY: number,
  svgH: number,
  svgW = 100
): string {
  // X positions evenly spaced
  const xs = state.map((_, i) => (i / (POINT_COUNT - 1)) * svgW);
  const ys = state.map((pt) => baseY + pt.y);

  // Start at bottom-left corner, draw up to wave start
  let d = `M 0 ${svgH} L 0 ${ys[0]}`;

  // Smooth curve through all 5 points with cardinal-spline-style control points
  for (let i = 0; i < POINT_COUNT - 1; i++) {
    const cpX = (xs[i] + xs[i + 1]) / 2;
    d += ` C ${cpX} ${ys[i]}, ${cpX} ${ys[i + 1]}, ${xs[i + 1]} ${ys[i + 1]}`;
  }

  // Close bottom-right corner
  d += ` L ${svgW} ${svgH} Z`;
  return d;
}
