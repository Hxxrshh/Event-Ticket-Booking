import { describe, expect, it } from 'vitest';
import { makeEvent } from '../test/factories';
import { groupByWhen, whenLabel } from './groupByWhen';

const now = new Date('2030-03-01T10:00:00.000Z');
const inDays = (n: number) => new Date(now.getTime() + n * 864e5).toISOString();

describe('whenLabel', () => {
  it('labels the coming week, the week after, then months', () => {
    expect(whenLabel(inDays(2), now)).toBe('This week');
    expect(whenLabel(inDays(9), now)).toBe('Next week');
    expect(whenLabel('2030-05-10T10:00:00.000Z', now)).toBe('May');
    expect(whenLabel('2031-01-10T10:00:00.000Z', now)).toBe('January 2031');
  });
});

describe('groupByWhen', () => {
  it('keeps the order and groups neighbours with the same label', () => {
    const events = [
      makeEvent({ id: 'a', startsAt: inDays(1) }),
      makeEvent({ id: 'b', startsAt: inDays(3) }),
      makeEvent({ id: 'c', startsAt: inDays(10) }),
    ];

    const groups = groupByWhen(events, now);

    expect(groups.map((g) => g.label)).toEqual(['This week', 'Next week']);
    expect(groups[0].events.map((e) => e.id)).toEqual(['a', 'b']);
  });
});
