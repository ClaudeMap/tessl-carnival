/**
 * The storm over the midway: lightning across the sky, thunder a moment after
 * each strike, and an earthquake every ten seconds. Plain functions, so the
 * timings are testable without a browser; `midway.ts` draws and plays them.
 */

/** Seconds between the starts of two earthquakes. */
export const QUAKE_EVERY = 10;
/** How long, in seconds, each earthquake shakes. */
export const QUAKE_LENGTH = 1.6;
/** How far, in world pixels, the midway shakes at the start of an earthquake. */
export const QUAKE_STRENGTH = 5;
/** How long, in seconds, a bolt of lightning stays in the sky. */
export const STRIKE_LIFE = 0.45;

export interface Strike {
  /** Where the bolt runs, as fractions of the view's width and the sky's height. */
  points: { x: number; y: number }[];
  /** Seconds since the bolt struck. */
  age: number;
  /** Seconds left until its thunder rolls, or undefined once it has. */
  thunderIn: number | undefined;
}

export interface Storm {
  /** Seconds since the storm began. */
  time: number;
  /** Seconds until the next bolt. */
  nextStrike: number;
  strikes: Strike[];
}

export function createStorm(random: () => number): Storm {
  return { time: 0, nextStrike: 2 + random() * 3, strikes: [] };
}

/** A jagged bolt from the top of the sky down to the horizon. */
export function boltPoints(random: () => number): { x: number; y: number }[] {
  let x = 0.1 + random() * 0.8;
  const points = [{ x, y: 0 }];
  const steps = 7 + Math.floor(random() * 4);
  for (let i = 1; i <= steps; i++) {
    x = Math.min(0.95, Math.max(0.05, x + (random() - 0.5) * 0.06));
    points.push({ x, y: i / steps });
  }
  return points;
}

/**
 * Moves the storm on by `dt` seconds. Returns how many thunderclaps roll this
 * step, so the caller can play them.
 */
export function updateStorm(storm: Storm, dt: number, random: () => number): number {
  storm.time += dt;
  let thunder = 0;
  for (const strike of storm.strikes) {
    strike.age += dt;
    if (strike.thunderIn !== undefined) {
      strike.thunderIn -= dt;
      if (strike.thunderIn <= 0) {
        strike.thunderIn = undefined;
        thunder++;
      }
    }
  }
  // A bolt leaves the sky once it has faded and its thunder has rolled.
  storm.strikes = storm.strikes.filter((s) => s.age < STRIKE_LIFE || s.thunderIn !== undefined);

  storm.nextStrike -= dt;
  if (storm.nextStrike <= 0) {
    storm.nextStrike = 3 + random() * 5;
    storm.strikes.push({ points: boltPoints(random), age: 0, thunderIn: 0.3 + random() * 1.2 });
  }
  return thunder;
}

/** The bolts still lit, with how bright each is from 0 to 1. */
export function litStrikes(storm: Storm): { strike: Strike; glow: number }[] {
  return storm.strikes
    .filter((s) => s.age < STRIKE_LIFE)
    .map((strike) => ({ strike, glow: flicker(strike.age) }));
}

/** How brightly the whole midway lights up from the storm's bolts, from 0 to 1. */
export function flashAt(storm: Storm): number {
  return Math.max(0, ...litStrikes(storm).map((s) => s.glow));
}

/** A strike flashes twice: bright at once, dimmer a moment later, then fades. */
function flicker(age: number): number {
  if (age < 0 || age >= STRIKE_LIFE) return 0;
  if (age < 0.08) return 1;
  if (age < 0.14) return 0.2;
  if (age < 0.22) return 0.7;
  return 0.7 * (1 - (age - 0.22) / (STRIKE_LIFE - 0.22));
}

/** How strongly the ground is shaking at `time` seconds, from 0 to 1. */
export function quakeStrength(time: number): number {
  if (time < QUAKE_EVERY) return 0;
  const into = time % QUAKE_EVERY;
  return into < QUAKE_LENGTH ? 1 - into / QUAKE_LENGTH : 0;
}

/** How far, in world pixels, the earthquake moves the view at `time` seconds. */
export function quakeShake(time: number): { x: number; y: number } {
  const strength = quakeStrength(time) * QUAKE_STRENGTH;
  if (strength === 0) return { x: 0, y: 0 };
  return {
    x: Math.sin(time * 57) * strength,
    y: Math.sin(time * 43 + 1) * strength * 0.5,
  };
}
