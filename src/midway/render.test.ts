import { describe, expect, it } from 'vitest';
import { palette } from './palette';
import { elfLook } from './render';
import { seededRandom } from './world';

describe('elfLook', () => {
  it('dresses each elf from the palette', () => {
    const random = seededRandom(7);
    for (let i = 0; i < 50; i++) {
      const elf = elfLook(random);
      expect(palette.skins).toContain(elf.skin);
      expect(palette.elfHats).toContain(elf.hat);
      expect(palette.elfBobbles).toContain(elf.bobble);
      expect(palette.elfTunics).toContain(elf.tunic);
    }
  });

  it('stays inside the lists even when random returns its largest value', () => {
    const elf = elfLook(() => 0.9999999);
    expect(elf.tunic).toBe(palette.elfTunics[palette.elfTunics.length - 1]);
  });
});
