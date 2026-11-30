import { describe, expect, it } from 'vitest';
import {
  boltPoints,
  createStorm,
  flashAt,
  QUAKE_EVERY,
  QUAKE_LENGTH,
  QUAKE_STRENGTH,
  quakeShake,
  quakeStrength,
  STRIKE_LIFE,
  updateStorm,
} from './storm';
import { seededRandom } from './world';

/** Runs the storm for `seconds`, a frame at a time, and counts the thunder. */
function run(seconds: number, seed = 3) {
  const random = seededRandom(seed);
  const storm = createStorm(random);
  let thunder = 0;
  const seen = new Set<object>();
  let brightest = 0;
  for (let t = 0; t < seconds; t += 1 / 60) {
    thunder += updateStorm(storm, 1 / 60, random);
    for (const strike of storm.strikes) seen.add(strike);
    brightest = Math.max(brightest, flashAt(storm));
  }
  return { storm, thunder, strikes: seen.size, brightest };
}

describe('the earthquake', () => {
  it('shakes every ten seconds, starting ten seconds in', () => {
    expect(quakeStrength(0)).toBe(0);
    expect(quakeStrength(5)).toBe(0);
    for (const start of [QUAKE_EVERY, QUAKE_EVERY * 2, QUAKE_EVERY * 5]) {
      expect(quakeStrength(start)).toBe(1);
      expect(quakeStrength(start + QUAKE_LENGTH / 2)).toBeCloseTo(0.5);
      expect(quakeStrength(start + QUAKE_LENGTH)).toBeCloseTo(0);
      expect(quakeStrength(start + 5)).toBe(0);
    }
  });

  it('keeps the view still between quakes and within reach during one', () => {
    expect(quakeShake(4)).toEqual({ x: 0, y: 0 });
    let moved = 0;
    for (let t = QUAKE_EVERY; t < QUAKE_EVERY + QUAKE_LENGTH; t += 0.01) {
      const { x, y } = quakeShake(t);
      expect(Math.abs(x)).toBeLessThanOrEqual(QUAKE_STRENGTH);
      expect(Math.abs(y)).toBeLessThanOrEqual(QUAKE_STRENGTH);
      moved = Math.max(moved, Math.abs(x));
    }
    expect(moved).toBeGreaterThan(QUAKE_STRENGTH / 2);
  });
});

describe('the lightning', () => {
  it('strikes every few seconds and lights up the midway', () => {
    const { strikes, brightest } = run(60);
    expect(strikes).toBeGreaterThanOrEqual(7);
    expect(strikes).toBeLessThanOrEqual(20);
    expect(brightest).toBe(1);
  });

  it('rolls thunder once for every strike, a moment after it', () => {
    const random = seededRandom(9);
    const storm = createStorm(random);
    let t = 0;
    while (storm.strikes.length === 0) {
      expect(updateStorm(storm, 1 / 60, random)).toBe(0);
      t += 1 / 60;
    }
    const struck = t;
    let heard = 0;
    while (heard === 0) {
      heard = updateStorm(storm, 1 / 60, random);
      t += 1 / 60;
    }
    expect(heard).toBe(1);
    expect(t - struck).toBeGreaterThan(0.25);
    expect(t - struck).toBeLessThan(1.6);

    const { strikes, thunder, storm: after } = run(60);
    const pending = after.strikes.filter((s) => s.thunderIn !== undefined).length;
    expect(thunder + pending).toBe(strikes);
  });

  it('fades each bolt and clears it from the sky', () => {
    const random = seededRandom(4);
    const storm = createStorm(random);
    storm.nextStrike = 0;
    updateStorm(storm, 0, random);
    expect(flashAt(storm)).toBe(1);
    storm.nextStrike = 100;
    for (let t = 0; t < 2; t += 1 / 60) updateStorm(storm, 1 / 60, random);
    expect(flashAt(storm)).toBe(0);
    expect(storm.strikes).toHaveLength(0);
    expect(STRIKE_LIFE).toBeLessThan(2);
  });

  it('runs each bolt from the top of the sky to the horizon, on screen', () => {
    const random = seededRandom(11);
    for (let i = 0; i < 50; i++) {
      const points = boltPoints(random);
      expect(points[0].y).toBe(0);
      expect(points.at(-1)!.y).toBe(1);
      for (const p of points) {
        expect(p.x).toBeGreaterThan(0);
        expect(p.x).toBeLessThan(1);
      }
    }
  });
});
