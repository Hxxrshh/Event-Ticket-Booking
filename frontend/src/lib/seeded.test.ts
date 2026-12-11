import { describe, expect, it } from 'vitest';
import { between, seededRandom } from './seeded';

describe('seededRandom', () => {
  it('repeats the same sequence for the same seed', () => {
    const a = seededRandom('NEON-NIGHTS');
    const b = seededRandom('NEON-NIGHTS');
    expect([a(), a(), a()]).toEqual([b(), b(), b()]);
  });

  it('gives different sequences for different seeds', () => {
    expect(seededRandom('A')()).not.toEqual(seededRandom('B')());
  });

  it('keeps values in range', () => {
    const rand = seededRandom('range');
    for (let i = 0; i < 200; i++) {
      const n = between(rand, 3, 7);
      expect(n).toBeGreaterThanOrEqual(3);
      expect(n).toBeLessThanOrEqual(7);
    }
  });
});
