import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import {
  canCheckIn,
  computeGameState,
  isAllDone,
  isPlanned,
  levelFromXp,
  newBadges,
  nextMilestone,
  xpToNextLevel,
  type Checkin,
  type Habit,
} from './engine.ts';
import { addDays, daysBetween, isValidDate, localToday, weekdayOf } from './dates.ts';

// 2026-12-02 is a Wednesday.
const TODAY = '2026-12-02';
const LONG_AGO = '2026-01-01';

function habit(id: number, weekdays = '1234567', createdAt = LONG_AGO): Habit {
  return { id, name: `Vane ${id}`, emoji: null, weekdays, createdAt, archivedAt: null };
}

/** Check-ins for one habit on `days` consecutive days, ending `endDaysAgo` days before TODAY. */
function streakOf(habitId: number, days: number, endDaysAgo = 0): Checkin[] {
  const result: Checkin[] = [];
  for (let i = 0; i < days; i++) {
    result.push({ habitId, date: addDays(TODAY, -(endDaysAgo + i)) });
  }
  return result;
}

describe('dates', () => {
  test('addDays crosses month and year boundaries', () => {
    assert.equal(addDays('2026-11-30', 1), '2026-12-01');
    assert.equal(addDays('2026-12-31', 1), '2027-01-01');
    assert.equal(addDays('2026-03-01', -1), '2026-02-28');
  });

  test('daysBetween counts days', () => {
    assert.equal(daysBetween('2026-12-01', '2026-12-02'), 1);
    assert.equal(daysBetween('2026-12-02', '2026-12-01'), -1);
    assert.equal(daysBetween('2026-10-20', '2026-11-03'), 14); // across a DST change
  });

  test('weekdayOf uses 1 = Monday and 7 = Sunday', () => {
    assert.equal(weekdayOf('2026-11-30'), 1);
    assert.equal(weekdayOf(TODAY), 3);
    assert.equal(weekdayOf('2026-12-06'), 7);
  });

  test('localToday returns a valid date', () => {
    assert.equal(isValidDate(localToday()), true);
  });

  test('isValidDate rejects bad dates', () => {
    assert.equal(isValidDate('2026-12-02'), true);
    assert.equal(isValidDate('2026-02-30'), false);
    assert.equal(isValidDate('2/12/2026'), false);
  });
});

describe('planning', () => {
  test('a habit is planned on its weekdays only', () => {
    const weekdaysOnly = habit(1, '12345');
    assert.equal(isPlanned(weekdaysOnly, TODAY), true); // Wednesday
    assert.equal(isPlanned(weekdaysOnly, '2026-12-05'), false); // Saturday
  });

  test('a habit is not planned before it was created or after it was archived', () => {
    assert.equal(isPlanned(habit(1, '1234567', TODAY), '2026-12-01'), false);
    const archived = { ...habit(1), archivedAt: TODAY };
    assert.equal(isPlanned(archived, '2026-12-01'), true);
    assert.equal(isPlanned(archived, TODAY), false);
  });

  test('isAllDone needs every planned habit, and at least one', () => {
    const habits = [habit(1), habit(2)];
    assert.equal(isAllDone(habits, [{ habitId: 1, date: TODAY }], TODAY), false);
    assert.equal(
      isAllDone(
        habits,
        [
          { habitId: 1, date: TODAY },
          { habitId: 2, date: TODAY },
        ],
        TODAY,
      ),
      true,
    );
    assert.equal(isAllDone([], [], TODAY), false);
  });
});

describe('check-in window', () => {
  test('today and yesterday are allowed', () => {
    assert.equal(canCheckIn(TODAY, TODAY), true);
    assert.equal(canCheckIn('2026-12-01', TODAY), true);
  });

  test('two days ago and the future are not allowed', () => {
    assert.equal(canCheckIn('2026-11-30', TODAY), false);
    assert.equal(canCheckIn('2026-12-03', TODAY), false);
  });
});

describe('levels', () => {
  test('going from level n to n+1 costs 50 × n XP', () => {
    assert.equal(xpToNextLevel(1), 50);
    assert.equal(xpToNextLevel(3), 150);
  });

  test('levelFromXp', () => {
    assert.deepEqual(levelFromXp(0), { level: 1, xpIntoLevel: 0, xpForNextLevel: 50 });
    assert.deepEqual(levelFromXp(49), { level: 1, xpIntoLevel: 49, xpForNextLevel: 50 });
    assert.deepEqual(levelFromXp(50), { level: 2, xpIntoLevel: 0, xpForNextLevel: 100 });
    assert.deepEqual(levelFromXp(160), { level: 3, xpIntoLevel: 10, xpForNextLevel: 150 });
  });
});

describe('computeGameState', () => {
  test('no check-ins gives an empty state', () => {
    const state = computeGameState([habit(1)], [], TODAY);
    assert.equal(state.totalXp, 0);
    assert.equal(state.level, 1);
    assert.equal(state.streak, 0);
    assert.equal(state.stage, 0);
    assert.deepEqual(state.badges, []);
    assert.deepEqual(state.today, { planned: 1, done: 0, allDone: false });
  });

  test('10 XP per check-in, +15 when all of the day is done', () => {
    const habits = [habit(1), habit(2)];
    const one = computeGameState(habits, [{ habitId: 1, date: TODAY }], TODAY);
    assert.equal(one.totalXp, 10);
    assert.deepEqual(one.today, { planned: 2, done: 1, allDone: false });

    const both = computeGameState(
      habits,
      [
        { habitId: 1, date: TODAY },
        { habitId: 2, date: TODAY },
      ],
      TODAY,
    );
    assert.equal(both.totalXp, 10 + 10 + 15);
    assert.equal(both.today.allDone, true);
    assert.ok(both.badges.includes('perfect-day'));
  });

  test('a new habit does not take back the bonus from earlier perfect days', () => {
    const habits = [habit(1), habit(2, '1234567', TODAY)];
    const state = computeGameState(habits, [{ habitId: 1, date: '2026-12-01' }], TODAY);
    assert.equal(state.totalXp, 10 + 15);
  });

  test('streak counts days in a row with at least one check-in', () => {
    const state = computeGameState([habit(1)], streakOf(1, 5), TODAY);
    assert.equal(state.streak, 5);
    assert.equal(state.bestStreak, 5);
    assert.equal(state.stage, 5);
  });

  test('an empty today does not break the streak yet', () => {
    const state = computeGameState([habit(1)], streakOf(1, 3, 1), TODAY);
    assert.equal(state.streak, 3);
  });

  test('a missed day without freezes breaks the streak', () => {
    const state = computeGameState([habit(1)], streakOf(1, 3, 2), TODAY);
    assert.equal(state.streak, 0);
    assert.equal(state.bestStreak, 3);
  });

  test('one freeze day is earned per 7 days of streak, at most 2', () => {
    assert.equal(computeGameState([habit(1)], streakOf(1, 6), TODAY).freezes, 0);
    assert.equal(computeGameState([habit(1)], streakOf(1, 7), TODAY).freezes, 1);
    assert.equal(computeGameState([habit(1)], streakOf(1, 14), TODAY).freezes, 2);
    assert.equal(computeGameState([habit(1)], streakOf(1, 21), TODAY).freezes, 2);
  });

  test('a freeze day is used automatically and saves the streak', () => {
    // 7 days, a missed day (yesterday), then today.
    const checkins = [...streakOf(1, 7, 2), { habitId: 1, date: TODAY }];
    const state = computeGameState([habit(1)], checkins, TODAY);
    assert.equal(state.freezes, 0);
    assert.equal(state.streak, 8); // the frozen day does not count, but nothing is lost
    assert.equal(state.stage, 8);
    assert.ok(!state.badges.includes('comeback'));
  });

  test('when the freezes run out, the streak breaks', () => {
    // 7 days (1 freeze), then 2 missed days before today.
    const checkins = [...streakOf(1, 7, 3), { habitId: 1, date: TODAY }];
    const state = computeGameState([habit(1)], checkins, TODAY);
    assert.equal(state.streak, 1);
    assert.equal(state.bestStreak, 7);
  });

  test('the first check-in after a broken streak gives double XP', () => {
    const before = streakOf(1, 2, 3); // two days, then two missed days
    const habits = [habit(1), habit(2)];
    const state = computeGameState(
      habits,
      [...before, { habitId: 1, date: TODAY }, { habitId: 2, date: TODAY }],
      TODAY,
    );
    // 2 × 10 before, then 20 (comeback) + 10 + 15 bonus today
    assert.equal(state.totalXp, 20 + 20 + 10 + 15);
    assert.ok(state.badges.includes('comeback'));
  });

  test('no comeback bonus on the very first check-in', () => {
    const state = computeGameState([habit(1), habit(2)], [{ habitId: 1, date: TODAY }], TODAY);
    assert.equal(state.totalXp, 10);
    assert.ok(!state.badges.includes('comeback'));
  });

  test('stage grows one per day with a check-in, max 66', () => {
    assert.equal(computeGameState([habit(1)], streakOf(1, 33), TODAY).stage, 33);
    assert.equal(computeGameState([habit(1)], streakOf(1, 80), TODAY).stage, 66);
  });

  test('check-ins after today are ignored', () => {
    const state = computeGameState([habit(1)], [{ habitId: 1, date: '2026-12-03' }], TODAY);
    assert.equal(state.totalXp, 0);
    assert.equal(state.totalCheckins, 0);
  });

  test('undo: removing a check-in gives back the exact earlier state', () => {
    const habits = [habit(1), habit(2)];
    const checkins = streakOf(1, 10);
    const before = computeGameState(habits, checkins, TODAY);
    const withExtra = computeGameState(habits, [...checkins, { habitId: 2, date: TODAY }], TODAY);
    assert.notDeepEqual(withExtra, before);
    const undone = computeGameState(habits, checkins, TODAY);
    assert.deepEqual(undone, before);
  });

  test('streak works across a month boundary', () => {
    const checkins = streakOf(1, 5); // 2026-11-28 … 2026-12-02
    assert.equal(checkins.at(-1)?.date, '2026-11-28');
    assert.equal(computeGameState([habit(1)], checkins, TODAY).streak, 5);
  });
});

describe('badges', () => {
  test('first step, one week and two weeks', () => {
    assert.deepEqual(computeGameState([habit(1)], streakOf(1, 1), TODAY).badges, [
      'first-step',
      'perfect-day',
    ]);
    const week = computeGameState([habit(1), habit(2)], streakOf(1, 7), TODAY);
    assert.ok(week.badges.includes('one-week'));
    assert.ok(!week.badges.includes('two-weeks'));
    const twoWeeks = computeGameState([habit(1)], streakOf(1, 14), TODAY);
    assert.ok(twoWeeks.badges.includes('two-weeks'));
  });

  test('halfway at stage 33 and journey complete at stage 66', () => {
    const at32 = computeGameState([habit(1)], streakOf(1, 32), TODAY);
    assert.ok(!at32.badges.includes('halfway'));
    const at33 = computeGameState([habit(1)], streakOf(1, 33), TODAY);
    assert.ok(at33.badges.includes('halfway'));
    assert.ok(!at33.badges.includes('journey-complete'));
    const at66 = computeGameState([habit(1)], streakOf(1, 66), TODAY);
    assert.ok(at66.badges.includes('journey-complete'));
  });

  test('collector needs 5 different habits', () => {
    const habits = [1, 2, 3, 4, 5, 6].map((id) => habit(id));
    const four = [1, 2, 3, 4].map((habitId) => ({ habitId, date: TODAY }));
    assert.ok(!computeGameState(habits, four, TODAY).badges.includes('collector'));
    const five = [...four, { habitId: 5, date: TODAY }];
    assert.ok(computeGameState(habits, five, TODAY).badges.includes('collector'));
  });

  test('newBadges lists only badges that were not there before', () => {
    const before = computeGameState([habit(1), habit(2)], [], TODAY);
    const after = computeGameState([habit(1), habit(2)], [{ habitId: 1, date: TODAY }], TODAY);
    assert.deepEqual(newBadges(before, after), ['first-step']);
    assert.deepEqual(newBadges(after, after), []);
  });
});

describe('nextMilestone', () => {
  test('halfway, then the goal, then nothing', () => {
    assert.deepEqual(nextMilestone(12), { label: 'Halvvejs', daysLeft: 21 });
    assert.deepEqual(nextMilestone(33), { label: 'Målet', daysLeft: 33 });
    assert.equal(nextMilestone(66), null);
  });
});
