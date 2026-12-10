export interface CinemaMote {
  id: number;
  x: number; // normalized 0..1
  y: number; // normalized 0..1
  depth: number; // 0.25 (far) .. 1.0 (near)
  radius: number; // px base radius
  vx: number; // normalized units per second
  vy: number; // normalized units per second
  phase: number; // radians
  alpha: number; // base opacity 0..1
  isBokeh: boolean;
}

export interface CinemaLightBeam {
  originX: number; // normalized 0..1
  spread: number; // fraction of viewport width
  angle: number; // radians
  speed: number; // rad/s
  phase: number;
  maxAlpha: number;
  hue: 'sapphire' | 'ice';
}

/**
 * Deterministic PRNG (Mulberry32) so ambient particles are reproducible and testable.
 */
export function createSeededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Generates a balanced field of depth-sorted studio dust motes and soft bokeh orbs
 * concentrated tastefully around the frame edges so the center portrait stays crisp.
 */
export function createCinemaMotes(count = 36, seed = 202604): CinemaMote[] {
  const rand = createSeededRandom(seed);
  const motes: CinemaMote[] = [];

  for (let i = 0; i < count; i++) {
    const isBokeh = i < Math.floor(count * 0.28);
    const depth = 0.28 + rand() * 0.72;

    // Gently bias particles toward left/right framing lanes while leaving soft scatter across canvas
    let x = rand();
    if (i % 3 !== 0) {
      x = i % 2 === 0 ? rand() * 0.36 : 0.64 + rand() * 0.36;
    }

    const y = rand();
    const radius = isBokeh ? 14 + depth * 28 : 1.1 + depth * 2.1;
    const vx = (rand() - 0.5) * (isBokeh ? 0.0045 : 0.008) * depth;
    const vy = -(isBokeh ? 0.004 : 0.009) * (0.4 + depth * 0.75);
    const phase = rand() * Math.PI * 2;
    const alpha = isBokeh ? 0.045 + rand() * 0.055 : 0.22 + rand() * 0.42;

    motes.push({
      id: i,
      x,
      y,
      depth,
      radius,
      vx,
      vy,
      phase,
      alpha,
      isBokeh,
    });
  }

  return motes.sort((a, b) => a.depth - b.depth);
}

export const CINEMA_LIGHT_BEAMS: CinemaLightBeam[] = [
  {
    originX: 0.22,
    spread: 0.32,
    angle: -0.34,
    speed: 0.19,
    phase: 0.2,
    maxAlpha: 0.085,
    hue: 'sapphire',
  },
  {
    originX: 0.54,
    spread: 0.28,
    angle: -0.18,
    speed: 0.14,
    phase: 2.1,
    maxAlpha: 0.065,
    hue: 'ice',
  },
  {
    originX: 0.82,
    spread: 0.34,
    angle: 0.26,
    speed: 0.16,
    phase: 4.0,
    maxAlpha: 0.075,
    hue: 'sapphire',
  },
];

/**
 * Advances a mote smoothly with sinusoidal air-current drift and seamless wraparound.
 */
export function stepCinemaMote(
  mote: CinemaMote,
  dtSeconds: number,
  elapsedSeconds: number
): CinemaMote {
  const clampedDt = Math.min(Math.max(dtSeconds, 0), 0.1);
  const driftX = Math.sin(elapsedSeconds * 0.42 + mote.phase) * 0.0032 * mote.depth;

  let nextX = mote.x + (mote.vx + driftX) * clampedDt;
  let nextY = mote.y + mote.vy * clampedDt;

  if (nextY < -0.08) nextY = 1.08;
  if (nextY > 1.08) nextY = -0.08;
  if (nextX < -0.08) nextX = 1.08;
  if (nextX > 1.08) nextX = -0.08;

  return {
    ...mote,
    x: nextX,
    y: nextY,
  };
}

/**
 * Computes breathing opacity for a volumetric studio light beam.
 */
export function computeBeamOpacity(beam: CinemaLightBeam, elapsedSeconds: number): number {
  const wave = 0.5 + 0.5 * Math.sin(elapsedSeconds * beam.speed + beam.phase);
  return Number((beam.maxAlpha * (0.45 + 0.55 * wave)).toFixed(4));
}
