import { describe, expect, it } from 'vitest';
import {
  boothInReach,
  canStand,
  createCritters,
  createVisitors,
  createWalker,
  findPath,
  followPath,
  inputDirection,
  isBlocked,
  layoutMidway,
  pathToBooth,
  RINK_MARGIN,
  SANTAS,
  skaterAt,
  seededRandom,
  snowballAt,
  SNOWBALL_FLIGHT,
  SNOWBALL_RANGE,
  throwSnowballs,
  toScreen,
  toTile,
  updateCritter,
  updateSnowballs,
  updateVisitor,
  walk,
} from './world';

describe('layoutMidway', () => {
  it('gives every game its own booth, nearest the gate first', () => {
    const map = layoutMidway(['water-cannon', 'ring-toss', 'hook-a-duck']);
    const open = map.booths.filter((b) => b.gameId);
    expect(open.map((b) => b.gameId)).toEqual(['water-cannon', 'ring-toss', 'hook-a-duck']);
    expect(open[0].y).toBeGreaterThan(open[2].y);
  });

  it('fills spare slots with coming-soon booths', () => {
    const map = layoutMidway(['water-cannon']);
    expect(map.booths).toHaveLength(4);
    expect(map.booths.filter((b) => !b.gameId)).toHaveLength(3);
  });

  it('grows the avenue as games are added', () => {
    const ids = Array.from({ length: 9 }, (_, i) => `game-${i}`);
    const small = layoutMidway(ids.slice(0, 1));
    const big = layoutMidway(ids);
    expect(big.booths.filter((b) => b.gameId)).toHaveLength(9);
    expect(big.height).toBeGreaterThan(small.height);
  });

  it('blocks booths and keeps the edge fenced', () => {
    const map = layoutMidway(['water-cannon']);
    const booth = map.booths[0];
    expect(isBlocked(map, booth.x, booth.y)).toBe(true);
    expect(isBlocked(map, 0, 5)).toBe(true);
    expect(isBlocked(map, map.width - 1, 5)).toBe(true);
    expect(isBlocked(map, -1, 0)).toBe(true);
  });

  it('lets the player reach every booth from the gate', () => {
    const ids = Array.from({ length: 7 }, (_, i) => `game-${i}`);
    const map = layoutMidway(ids);
    expect(canStand(map, map.spawn.x, map.spawn.y)).toBe(true);
    for (const booth of map.booths) {
      const path = pathToBooth(map, map.spawn, booth);
      expect(path, `booth ${booth.index}`).toBeDefined();
      expect(boothInReach(map, path!.at(-1)!)).toBe(booth);
    }
  });

  it('never stacks booths and scenery on the same tile, however many games there are', () => {
    for (const count of [0, 1, 4, 9, 15]) {
      const map = layoutMidway(Array.from({ length: count }, (_, i) => `game-${i}`));
      const taken = new Set<string>();
      for (const thing of [...map.booths, ...map.props]) {
        for (let y = thing.y; y < thing.y + thing.h; y++) {
          for (let x = thing.x; x < thing.x + thing.w; x++) {
            expect(taken.has(`${x},${y}`), `${count} games: ${x},${y}`).toBe(false);
            expect(x > 0 && y > 0 && x < map.width - 1 && y < map.height - 1).toBe(true);
            taken.add(`${x},${y}`);
          }
        }
      }
    }
  });

  it('keeps the avenue clear from the gate to the big top', () => {
    const map = layoutMidway(['water-cannon']);
    for (let y = 6; y < map.height - 1; y++) {
      expect(isBlocked(map, map.avenueX, y)).toBe(false);
      expect(isBlocked(map, map.avenueX + 1, y)).toBe(false);
    }
  });

  it('has an ice rink off the paths, however many games there are', () => {
    for (const count of [0, 1, 9]) {
      const map = layoutMidway(Array.from({ length: count }, (_, i) => `game-${i}`));
      const rink = map.props.find((p) => p.kind === 'ice-rink')!;
      expect(rink, `${count} games`).toBeDefined();
      for (let y = rink.y; y < rink.y + rink.h; y++) {
        for (let x = rink.x; x < rink.x + rink.w; x++) {
          expect(map.ground[y * map.width + x], `${count} games: ${x},${y}`).toBe('grass');
          expect(isBlocked(map, x, y)).toBe(true);
        }
      }
    }
  });

  it('is the same on every visit', () => {
    expect(layoutMidway(['a'])).toEqual(layoutMidway(['a']));
  });
});

describe('isometric projection', () => {
  it('turns tiles into screen pixels and back', () => {
    expect(toScreen(1, 0)).toEqual({ x: 16, y: 8 });
    expect(toScreen(0, 1)).toEqual({ x: -16, y: 8 });
    const back = toTile(toScreen(3.25, 7.5).x, toScreen(3.25, 7.5).y);
    expect(back.x).toBeCloseTo(3.25);
    expect(back.y).toBeCloseTo(7.5);
  });

  it('walks up the screen when up is pressed', () => {
    const up = inputDirection(0, -1);
    const step = toScreen(up.x, up.y);
    expect(step.x).toBeCloseTo(0);
    expect(step.y).toBeLessThan(0);
    expect(Math.hypot(up.x, up.y)).toBeCloseTo(1);
    expect(inputDirection(0, 0)).toEqual({ x: 0, y: 0 });
  });
});

describe('walking', () => {
  it('moves freely across open ground', () => {
    const map = layoutMidway([]);
    const walker = createWalker(map.spawn);
    walk(map, walker, { x: 0, y: -1 }, 0.25);
    expect(walker.y).toBeCloseTo(map.spawn.y - 0.25 * 4.2);
    expect(walker.walking).toBe(true);
    expect(walker.facing).toBe('back');
  });

  it("can't walk through a booth", () => {
    const map = layoutMidway(['water-cannon']);
    const booth = map.booths[0];
    const walker = createWalker({ x: booth.x + 1, y: booth.y + booth.h + 0.5 });
    for (let i = 0; i < 60; i++) walk(map, walker, { x: 0, y: -1 }, 1 / 60);
    expect(walker.y).toBeGreaterThanOrEqual(booth.y + booth.h + 0.3 - 1e-9);
  });

  it('follows a path to the end', () => {
    const map = layoutMidway([]);
    const walker = createWalker(map.spawn);
    walker.path = findPath(map, walker, { x: map.avenueX, y: 5 })!;
    let done = false;
    for (let i = 0; i < 600 && !done; i++) done = followPath(walker, 1 / 30);
    expect(done).toBe(true);
    expect(walker.x).toBe(map.avenueX + 0.5);
    expect(walker.y).toBe(5.5);
  });
});

describe('findPath', () => {
  it('goes round booths rather than through them', () => {
    const map = layoutMidway(['water-cannon']);
    const booth = map.booths[0];
    const path = findPath(
      map,
      { x: booth.x - 0.5, y: booth.y + 1 },
      { x: booth.x + booth.w, y: booth.y + 1 },
    )!;
    expect(path).toBeDefined();
    for (const step of path)
      expect(isBlocked(map, Math.floor(step.x), Math.floor(step.y))).toBe(false);
  });

  it('gives up on tiles nobody can stand on', () => {
    const map = layoutMidway(['water-cannon']);
    const booth = map.booths[0];
    expect(findPath(map, map.spawn, { x: booth.x, y: booth.y })).toBeUndefined();
  });
});

describe('boothInReach', () => {
  it('finds the booth the player is standing at, and nothing out in the open', () => {
    const map = layoutMidway(['water-cannon']);
    const booth = map.booths[0];
    expect(boothInReach(map, { x: booth.x + 1, y: booth.y + booth.h + 0.5 })).toBe(booth);
    expect(boothInReach(map, map.spawn)).toBeUndefined();
  });
});

describe('visitors', () => {
  it('stroll the midway without walking into anything', () => {
    const map = layoutMidway(['water-cannon']);
    const random = seededRandom(1);
    const visitors = createVisitors(map, 5, random);
    for (let i = 0; i < 900; i++) {
      for (const visitor of visitors) updateVisitor(map, visitor, 1 / 30, random);
    }
    for (const visitor of visitors) {
      expect(isBlocked(map, Math.floor(visitor.x), Math.floor(visitor.y))).toBe(false);
      expect(visitor.stride).toBeGreaterThan(0);
    }
  });
});

describe('critters', () => {
  const counts = { reindeer: 3, horses: 2, elves: 6 };

  it('brings reindeer, horses and elves to the midway', () => {
    const map = layoutMidway(['water-cannon']);
    const critters = createCritters(map, counts, seededRandom(2));
    const kinds = critters.map((c) => c.kind);
    expect(kinds.filter((k) => k === 'reindeer')).toHaveLength(3);
    expect(kinds.filter((k) => k === 'horse')).toHaveLength(2);
    expect(kinds.filter((k) => k === 'elf')).toHaveLength(6);
  });

  it('run about without running into anything, elves staying near their fight', () => {
    const map = layoutMidway(['water-cannon']);
    const random = seededRandom(3);
    const critters = createCritters(map, counts, random);
    for (let i = 0; i < 900; i++) {
      for (const critter of critters) updateCritter(map, critter, 1 / 30, random);
    }
    for (const critter of critters) {
      expect(isBlocked(map, Math.floor(critter.x), Math.floor(critter.y))).toBe(false);
      expect(critter.stride).toBeGreaterThan(0);
      if (critter.kind === 'elf') {
        expect(Math.hypot(critter.x - critter.home.x, critter.y - critter.home.y)).toBeLessThan(
          critter.roam + 1,
        );
      }
    }
  });
});

describe('snowballs', () => {
  const map = layoutMidway(['water-cannon']);
  const elfAt = (x: number, y: number) => {
    const [elf] = createCritters(map, { reindeer: 0, horses: 0, elves: 1 }, seededRandom(4));
    return { ...elf, x, y, reload: 0 };
  };

  it('are thrown by an elf at the nearest other elf in range', () => {
    const thrower = elfAt(5, 5);
    const near = elfAt(7, 5);
    const far = elfAt(5, 5 + SNOWBALL_RANGE + 1);
    const [horse] = createCritters(map, { reindeer: 0, horses: 1, elves: 0 }, seededRandom(5));
    Object.assign(horse, { x: 5.5, y: 5 });
    near.reload = far.reload = 10;
    const thrown = throwSnowballs([thrower, near, far, horse], 0.1, seededRandom(6));
    expect(thrown).toEqual([{ from: { x: 5, y: 5 }, to: { x: 7, y: 5 }, age: 0 }]);
    expect(thrower.reload).toBeGreaterThan(0);
  });

  it('are not thrown with nobody in range', () => {
    const thrown = throwSnowballs(
      [elfAt(2, 2), elfAt(2, 2 + SNOWBALL_RANGE + 1)],
      0.1,
      Math.random,
    );
    expect(thrown).toEqual([]);
  });

  it('fly in an arc and land where they were aimed', () => {
    const ball = { from: { x: 2, y: 2 }, to: { x: 6, y: 2 }, age: 0 };
    const balls = [ball];
    expect(updateSnowballs(balls, SNOWBALL_FLIGHT / 2)).toEqual([]);
    expect(snowballAt(ball)).toEqual({ x: 4, y: 2, lift: 1 });
    expect(updateSnowballs(balls, SNOWBALL_FLIGHT)).toEqual([{ x: 6, y: 2 }]);
    expect(balls).toEqual([]);
  });
});

describe('skating Santas', () => {
  const rink = layoutMidway(['water-cannon']).props.find((p) => p.kind === 'ice-rink')!;
  const times = Array.from({ length: 200 }, (_, i) => i * 0.37);
  const santas = Array.from({ length: SANTAS }, (_, i) => i);

  it('keeps every Santa on the ice, clear of the boards', () => {
    for (const t of times) {
      for (const i of santas) {
        const s = skaterAt(rink, i, t);
        expect(s.x).toBeGreaterThan(rink.x + RINK_MARGIN);
        expect(s.x).toBeLessThan(rink.x + rink.w - RINK_MARGIN);
        expect(s.y).toBeGreaterThan(rink.y + RINK_MARGIN);
        expect(s.y).toBeLessThan(rink.y + rink.h - RINK_MARGIN);
      }
    }
  });

  it('never lets two Santas bump into each other', () => {
    for (const t of times) {
      const at = santas.map((i) => skaterAt(rink, i, t));
      for (let a = 0; a < at.length; a++) {
        for (let b = a + 1; b < at.length; b++) {
          expect(Math.hypot(at[a].x - at[b].x, at[a].y - at[b].y)).toBeGreaterThan(0.3);
        }
      }
    }
  });

  it('skates round the rink, gliding the way they face', () => {
    for (const i of santas) {
      const now = skaterAt(rink, i, 4);
      const soon = skaterAt(rink, i, 4.05);
      const moved = Math.hypot(soon.x - now.x, soon.y - now.y);
      expect(moved).toBeGreaterThan(0.01);
      expect(((soon.x - now.x) * now.dx + (soon.y - now.y) * now.dy) / moved).toBeGreaterThan(0.8);
      expect(Math.hypot(now.dx, now.dy)).toBeCloseTo(1);
    }
  });
});
