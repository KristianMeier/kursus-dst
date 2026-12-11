// Pure functions for the statistics page. Like the engine: no database, no clock.

import { addDays, weekdayOf } from './dates.ts';
import { plannedHabits, type Checkin, type Habit } from './engine.ts';

export const HEATMAP_WEEKS = 8;

export type HeatmapDay = {
  date: string;
  planned: number;
  done: number;
  /** Share of the planned habits that were done, 0–1. null when nothing was planned. */
  ratio: number | null;
  /** Days after today are shown empty. */
  future: boolean;
};

/**
 * The last 8 weeks, Monday to Sunday, ending with the current week.
 * Returned day by day, so the frontend can lay it out as 8 columns of 7 days.
 */
export function buildHeatmap(
  habits: readonly Habit[],
  checkins: readonly Checkin[],
  today: string,
): HeatmapDay[] {
  const thisMonday = addDays(today, 1 - weekdayOf(today));
  const start = addDays(thisMonday, -7 * (HEATMAP_WEEKS - 1));
  const days: HeatmapDay[] = [];

  for (let i = 0; i < HEATMAP_WEEKS * 7; i++) {
    const date = addDays(start, i);
    const planned = plannedHabits(habits, date);
    const done = planned.filter((habit) =>
      checkins.some((checkin) => checkin.habitId === habit.id && checkin.date === date),
    ).length;
    days.push({
      date,
      planned: planned.length,
      done,
      ratio: planned.length === 0 ? null : done / planned.length,
      future: date > today,
    });
  }
  return days;
}

/** The habit with the most check-ins, or null when nothing has been checked off yet. */
export function mostCompletedHabit(
  habits: readonly Habit[],
  checkins: readonly Checkin[],
): { habit: Habit; count: number } | null {
  let best: { habit: Habit; count: number } | null = null;
  for (const habit of habits) {
    const count = checkins.filter((checkin) => checkin.habitId === habit.id).length;
    if (count > 0 && (best === null || count > best.count)) best = { habit, count };
  }
  return best;
}
