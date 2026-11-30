/**
 * The winter wonderland over the midway: the northern lights rippling across
 * the sky, stars twinkling above them, Santa's sleigh flying past every so
 * often, and glittering snowflakes drifting down with the elves. Plain
 * functions, so the timings are testable without a browser; `render.ts` draws
 * them and `midway.ts` runs them.
 */

/** Seconds between the starts of two passes of Santa's sleigh. */
export const SLEIGH_EVERY = 16;
/** How long, in seconds, the sleigh takes to cross the sky. */
export const SLEIGH_LENGTH = 7;
/** How many ribbons of the northern lights hang in the sky. */
export const AURORA_BANDS = 3;

/** Where Santa's sleigh is in the sky, as fractions of the view's width and the sky's height. */
export interface SleighSpot {
  x: number;
  y: number;
  /** How far through its pass the sleigh is, from 0 to 1. */
  progress: number;
}

/**
 * Where Santa's sleigh is at `time` seconds, or undefined while it is out of
 * sight. It flies right to left, a little off the edges at each end, rising
 * and dipping in a gentle swoop as it goes.
 */
export function sleighAt(time: number): SleighSpot | undefined {
  if (time < 0) return undefined;
  const into = time % SLEIGH_EVERY;
  if (into >= SLEIGH_LENGTH) return undefined;
  const progress = into / SLEIGH_LENGTH;
  return {
    x: 1.2 - progress * 1.4,
    y: 0.32 + Math.sin(progress * Math.PI * 2) * 0.08 - Math.sin(progress * Math.PI) * 0.1,
    progress,
  };
}

/**
 * How far down the sky, as a fraction of its height, the top of an aurora
 * ribbon hangs at `x` (a fraction of the view's width) and `t` seconds. Each
 * band ripples at its own pace, and stays inside the top half of the sky.
 */
export function auroraTop(band: number, x: number, t: number): number {
  const wave =
    Math.sin(x * (5 + band * 1.7) + t * (0.35 + band * 0.12) + band * 2.1) * 0.05 +
    Math.sin(x * (11 + band * 2.3) - t * (0.6 + band * 0.07)) * 0.025;
  return 0.12 + band * 0.08 + wave;
}

/** How bright a twinkling light is at `t` seconds, from 0.2 to 1. `seed` sets its rhythm. */
export function twinkle(t: number, seed: number): number {
  const s = Math.sin(t * (1.5 + (seed % 1) * 2.5) + seed * 17);
  return 0.6 + s * 0.4;
}

export interface Star {
  /** Where the star sits, as fractions of the view's width and the sky's height. */
  x: number;
  y: number;
  size: number;
  /** Sets the star's twinkling rhythm, so they don't all twinkle together. */
  seed: number;
}

/** Stars scattered over the upper sky. */
export function createStars(count: number, random: () => number): Star[] {
  return Array.from({ length: count }, () => ({
    x: random(),
    y: random() * 0.6,
    size: 0.6 + random() * 1.2,
    seed: random() * 100,
  }));
}

export interface Crystal {
  /** Where the flake starts, as fractions of the view's width and height. */
  x: number;
  y: number;
  /** Its radius, in screen pixels. */
  size: number;
  /** How fast it falls, in screen pixels a second. */
  speed: number;
  /** How fast it turns, in radians a second; negative turns it the other way. */
  spin: number;
}

/** Six-armed snowflakes, from tiny specks to big glittering ones. */
export function createCrystals(count: number, random: () => number): Crystal[] {
  return Array.from({ length: count }, () => ({
    x: random(),
    y: random(),
    size: 1.5 + random() * random() * 5,
    speed: 14 + random() * 26,
    spin: (random() - 0.5) * 1.6,
  }));
}

/**
 * Where a snowflake is at `t` seconds, in screen pixels, in a view `width` by
 * `height`. It falls, sways and wraps round, so it never runs out.
 */
export function crystalAt(
  flake: Crystal,
  t: number,
  width: number,
  height: number,
): { x: number; y: number; angle: number } {
  const wrap = (v: number, size: number) => ((v % size) + size) % size;
  const sway = Math.sin(t * 0.6 + flake.x * 30) * 10;
  return {
    x: wrap(flake.x * width + sway, width),
    y: wrap(flake.y * height + t * flake.speed, height),
    angle: t * flake.spin,
  };
}
