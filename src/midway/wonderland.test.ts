import { describe, expect, it } from 'vitest';
import {
  AURORA_BANDS,
  auroraTop,
  createCrystals,
  createStars,
  crystalAt,
  SLEIGH_EVERY,
  SLEIGH_LENGTH,
  sleighAt,
  twinkle,
} from './wonderland';
import { seededRandom } from './world';

describe('sleighAt', () => {
  it('flies across the sky from right to left, then leaves', () => {
    const start = sleighAt(0)!;
    const middle = sleighAt(SLEIGH_LENGTH / 2)!;
    const end = sleighAt(SLEIGH_LENGTH - 0.01)!;
    expect(start.x).toBeGreaterThan(1);
    expect(middle.x).toBeGreaterThan(0);
    expect(middle.x).toBeLessThan(1);
    expect(end.x).toBeLessThan(0);
    expect(sleighAt(SLEIGH_LENGTH + 0.5)).toBeUndefined();
  });

  it('comes back every SLEIGH_EVERY seconds', () => {
    expect(sleighAt(SLEIGH_EVERY + 1)).toEqual(sleighAt(1));
    expect(sleighAt(SLEIGH_EVERY * 3 + 2)?.progress).toBeCloseTo(2 / SLEIGH_LENGTH);
  });

  it('stays up in the sky', () => {
    for (let t = 0; t < SLEIGH_LENGTH; t += 0.1) {
      const { y } = sleighAt(t)!;
      expect(y).toBeGreaterThan(0);
      expect(y).toBeLessThan(1);
    }
  });

  it('is nowhere before the midway starts', () => {
    expect(sleighAt(-1)).toBeUndefined();
  });
});

describe('auroraTop', () => {
  it('keeps every band inside the top half of the sky', () => {
    for (let band = 0; band < AURORA_BANDS; band++) {
      for (let x = 0; x <= 1; x += 0.05) {
        for (let t = 0; t < 60; t += 1.3) {
          const top = auroraTop(band, x, t);
          expect(top).toBeGreaterThan(0);
          expect(top).toBeLessThan(0.5);
        }
      }
    }
  });

  it('ripples as time passes', () => {
    expect(auroraTop(0, 0.5, 0)).not.toBeCloseTo(auroraTop(0, 0.5, 3));
  });
});

describe('twinkle', () => {
  it('stays between dim and full brightness', () => {
    for (let t = 0; t < 20; t += 0.07) {
      const glow = twinkle(t, 12.3);
      expect(glow).toBeGreaterThanOrEqual(0.2 - 1e-9);
      expect(glow).toBeLessThanOrEqual(1 + 1e-9);
    }
  });

  it('gives different lights different rhythms', () => {
    expect(twinkle(1, 1.4)).not.toBeCloseTo(twinkle(1, 7.9));
  });
});

describe('createStars', () => {
  it('scatters the stars over the upper sky', () => {
    const stars = createStars(40, seededRandom(5));
    expect(stars).toHaveLength(40);
    for (const star of stars) {
      expect(star.x).toBeGreaterThanOrEqual(0);
      expect(star.x).toBeLessThan(1);
      expect(star.y).toBeLessThan(0.6);
    }
  });
});

describe('crystalAt', () => {
  const [flake] = createCrystals(1, seededRandom(9));

  it('falls as time passes', () => {
    const a = crystalAt(flake, 0, 800, 600);
    const b = crystalAt(flake, 0.5, 800, 600);
    const fell = (b.y - a.y + 600) % 600;
    expect(fell).toBeCloseTo(flake.speed * 0.5);
  });

  it('wraps round inside the view, however long it falls', () => {
    for (const t of [0, 10, 100, 1000]) {
      const p = crystalAt(flake, t, 800, 600);
      expect(p.x).toBeGreaterThanOrEqual(0);
      expect(p.x).toBeLessThan(800);
      expect(p.y).toBeGreaterThanOrEqual(0);
      expect(p.y).toBeLessThan(600);
    }
  });

  it('holds still when time does', () => {
    expect(crystalAt(flake, 0, 800, 600)).toEqual(crystalAt(flake, 0, 800, 600));
  });
});
