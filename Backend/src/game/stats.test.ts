import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { buildHeatmap, mostCompletedHabit } from './stats.ts';
import type { Habit } from './engine.ts';

const TODAY = '2026-12-02'; // Wednesday

function habit(id: number, weekdays = '1234567'): Habit {
  return {
    id,
    name: `Vane ${id}`,
    emoji: null,
    weekdays,
    createdAt: '2026-01-01',
    archivedAt: null,
  };
}

describe('buildHeatmap', () => {
  test('covers 8 whole weeks from Monday to Sunday', () => {
    const days = buildHeatmap([habit(1)], [], TODAY);
    assert.equal(days.length, 56);
    assert.equal(days[0].date, '2026-10-12'); // a Monday
    assert.equal(days.at(-1)?.date, '2026-12-06'); // this week's Sunday
  });

  test('ratio is the share of planned habits done; days after today are future', () => {
    const days = buildHeatmap(
      [habit(1), habit(2)],
      [
        { habitId: 1, date: TODAY },
        { habitId: 1, date: '2026-12-01' },
        { habitId: 2, date: '2026-12-01' },
      ],
      TODAY,
    );
    const byDate = new Map(days.map((day) => [day.date, day]));
    assert.equal(byDate.get(TODAY)?.ratio, 0.5);
    assert.equal(byDate.get('2026-12-01')?.ratio, 1);
    assert.equal(byDate.get('2026-11-30')?.ratio, 0);
    assert.equal(byDate.get('2026-12-03')?.future, true);
  });

  test('a day with nothing planned has ratio null', () => {
    const days = buildHeatmap([habit(1, '1')], [], TODAY);
    assert.equal(days.find((day) => day.date === TODAY)?.ratio, null);
  });
});

describe('mostCompletedHabit', () => {
  test('finds the habit with most check-ins', () => {
    const result = mostCompletedHabit(
      [habit(1), habit(2)],
      [
        { habitId: 2, date: TODAY },
        { habitId: 2, date: '2026-12-01' },
        { habitId: 1, date: TODAY },
      ],
    );
    assert.equal(result?.habit.id, 2);
    assert.equal(result?.count, 2);
  });

  test('is null without check-ins', () => {
    assert.equal(mostCompletedHabit([habit(1)], []), null);
  });
});
