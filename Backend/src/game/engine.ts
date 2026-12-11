// The game's rules. Everything here is a pure function: no database, no clock.
// "today" is always passed in, so the same input always gives the same output.
// The game state is never stored – it is recomputed from the check-ins every time.

import { GAME_CONFIG } from './config.ts';
import { addDays, daysBetween, weekdayOf } from './dates.ts';

export type Habit = {
  id: number;
  name: string;
  emoji: string | null;
  /** Planned weekdays as digits, 1 = Monday … 7 = Sunday. '1234567' = every day. */
  weekdays: string;
  /** 'YYYY-MM-DD' – the habit is not planned before this day. */
  createdAt: string;
  archivedAt: string | null;
};

export type Checkin = {
  habitId: number;
  date: string;
};

export type BadgeId =
  | 'first-step'
  | 'one-week'
  | 'two-weeks'
  | 'perfect-day'
  | 'comeback'
  | 'halfway'
  | 'journey-complete'
  | 'collector';

export type Badge = {
  id: BadgeId;
  name: string;
  emoji: string;
  /** How you earn it – shown on badges you have not got yet. */
  description: string;
};

const HALFWAY_STAGE = GAME_CONFIG.journeyStages / 2;

export const BADGES: readonly Badge[] = [
  {
    id: 'first-step',
    name: 'Første skridt',
    emoji: '👣',
    description: 'Kryds din første vane af.',
  },
  { id: 'one-week', name: 'En hel uge', emoji: '📅', description: 'Hold en streak på 7 dage.' },
  { id: 'two-weeks', name: 'To uger', emoji: '🗓️', description: 'Hold en streak på 14 dage.' },
  {
    id: 'perfect-day',
    name: 'Perfekt dag',
    emoji: '⭐',
    description: 'Gennemfør alle dagens vaner på én dag.',
  },
  {
    id: 'comeback',
    name: 'Comeback',
    emoji: '💪',
    description: 'Kryds en vane af efter en brudt streak.',
  },
  {
    id: 'halfway',
    name: 'Halvvejs',
    emoji: '⛰️',
    description: `Nå etape ${HALFWAY_STAGE} på rejsen.`,
  },
  {
    id: 'journey-complete',
    name: 'Rejsen er slut',
    emoji: '🏁',
    description: `Nå etape ${GAME_CONFIG.journeyStages} på rejsen.`,
  },
  {
    id: 'collector',
    name: 'Samler',
    emoji: '🧺',
    description: `Gennemfør ${GAME_CONFIG.collectorHabitCount} forskellige vaner mindst én gang.`,
  },
];

export type GameState = {
  totalXp: number;
  level: number;
  /** XP earned inside the current level. */
  xpIntoLevel: number;
  /** XP needed to go from the current level to the next. */
  xpForNextLevel: number;
  streak: number;
  bestStreak: number;
  freezes: number;
  /** Journey stage, 0–66. */
  stage: number;
  totalCheckins: number;
  badges: BadgeId[];
  today: {
    planned: number;
    done: number;
    allDone: boolean;
  };
};

/** Is the habit planned on this date? (Right weekday, already created, not archived.) */
export function isPlanned(habit: Habit, date: string): boolean {
  if (date < habit.createdAt) return false;
  if (habit.archivedAt !== null && date >= habit.archivedAt) return false;
  return habit.weekdays.includes(String(weekdayOf(date)));
}

export function plannedHabits(habits: readonly Habit[], date: string): Habit[] {
  return habits.filter((habit) => isPlanned(habit, date));
}

/** Check-ins are only allowed for today and a limited number of days back – never the future. */
export function canCheckIn(date: string, today: string): boolean {
  const daysBack = daysBetween(date, today);
  return daysBack >= 0 && daysBack <= GAME_CONFIG.maxDaysBack;
}

/** XP needed to go from `level` to `level + 1`. */
export function xpToNextLevel(level: number): number {
  return GAME_CONFIG.xpPerLevelFactor * level;
}

/** Turns a total XP amount into a level (starting at 1) and the progress inside that level. */
export function levelFromXp(totalXp: number): {
  level: number;
  xpIntoLevel: number;
  xpForNextLevel: number;
} {
  let level = 1;
  let remaining = totalXp;
  while (remaining >= xpToNextLevel(level)) {
    remaining -= xpToNextLevel(level);
    level++;
  }
  return { level, xpIntoLevel: remaining, xpForNextLevel: xpToNextLevel(level) };
}

/** Did the user do every habit planned on this date? A day with nothing planned is never "all done". */
export function isAllDone(
  habits: readonly Habit[],
  checkins: readonly Checkin[],
  date: string,
): boolean {
  const planned = plannedHabits(habits, date);
  if (planned.length === 0) return false;
  return planned.every((habit) =>
    checkins.some((checkin) => checkin.habitId === habit.id && checkin.date === date),
  );
}

/**
 * The heart of the game. Walks through every day from the first check-in until today
 * and applies the rules from config.ts one day at a time.
 */
export function computeGameState(
  habits: readonly Habit[],
  checkins: readonly Checkin[],
  today: string,
): GameState {
  // Ignore check-ins after today, and group the rest by date.
  const checkinsByDate = new Map<string, Checkin[]>();
  for (const checkin of checkins) {
    if (checkin.date > today) continue;
    const list = checkinsByDate.get(checkin.date) ?? [];
    list.push(checkin);
    checkinsByDate.set(checkin.date, list);
  }
  const firstDate = [...checkinsByDate.keys()].sort()[0];

  let totalXp = 0;
  let streak = 0;
  let bestStreak = 0;
  let freezes = 0;
  let stage = 0;
  let totalCheckins = 0;
  let streakWasBroken = false;
  let comebackUsed = false;
  let hadPerfectDay = false;
  const completedHabitIds = new Set<number>();

  for (let date = firstDate; date !== undefined && date <= today; date = addDays(date, 1)) {
    const dayCheckins = checkinsByDate.get(date) ?? [];

    if (dayCheckins.length === 0) {
      // Today is not over yet, so an empty today never breaks the streak.
      if (date === today || streak === 0) continue;
      if (freezes > 0) {
        freezes--; // a freeze day saves the streak (but does not make it longer)
      } else {
        streak = 0;
        streakWasBroken = true;
      }
      continue;
    }

    // XP for each check-in. The first one after a broken streak counts double.
    for (const checkin of dayCheckins) {
      if (streakWasBroken) {
        totalXp += GAME_CONFIG.xpPerCheckin * GAME_CONFIG.comebackMultiplier;
        streakWasBroken = false;
        comebackUsed = true;
      } else {
        totalXp += GAME_CONFIG.xpPerCheckin;
      }
      completedHabitIds.add(checkin.habitId);
      totalCheckins++;
    }

    if (isAllDone(habits, dayCheckins, date)) {
      totalXp += GAME_CONFIG.allDoneBonusXp;
      hadPerfectDay = true;
    }

    streak++;
    bestStreak = Math.max(bestStreak, streak);
    if (streak % GAME_CONFIG.daysPerFreeze === 0) {
      freezes = Math.min(freezes + 1, GAME_CONFIG.maxFreezes);
    }
    stage = Math.min(stage + 1, GAME_CONFIG.journeyStages);
  }

  const badges: BadgeId[] = [];
  if (totalCheckins >= 1) badges.push('first-step');
  if (bestStreak >= 7) badges.push('one-week');
  if (bestStreak >= 14) badges.push('two-weeks');
  if (hadPerfectDay) badges.push('perfect-day');
  if (comebackUsed) badges.push('comeback');
  if (stage >= HALFWAY_STAGE) badges.push('halfway');
  if (stage >= GAME_CONFIG.journeyStages) badges.push('journey-complete');
  if (completedHabitIds.size >= GAME_CONFIG.collectorHabitCount) badges.push('collector');

  const todayCheckins = checkinsByDate.get(today) ?? [];
  const todayPlanned = plannedHabits(habits, today);
  const todayDone = todayPlanned.filter((habit) =>
    todayCheckins.some((checkin) => checkin.habitId === habit.id),
  ).length;

  return {
    totalXp,
    ...levelFromXp(totalXp),
    streak,
    bestStreak,
    freezes,
    stage,
    totalCheckins,
    badges,
    today: {
      planned: todayPlanned.length,
      done: todayDone,
      allDone: todayPlanned.length > 0 && todayDone === todayPlanned.length,
    },
  };
}

/** Badges that are in `after` but not in `before` – used to celebrate new badges. */
export function newBadges(before: GameState, after: GameState): BadgeId[] {
  return after.badges.filter((badge) => !before.badges.includes(badge));
}

/** The next milestone on the journey, e.g. { label: 'Halvvejs', daysLeft: 21 }, or null when done. */
export function nextMilestone(stage: number): { label: string; daysLeft: number } | null {
  if (stage < HALFWAY_STAGE) return { label: 'Halvvejs', daysLeft: HALFWAY_STAGE - stage };
  if (stage < GAME_CONFIG.journeyStages) {
    return { label: 'Målet', daysLeft: GAME_CONFIG.journeyStages - stage };
  }
  return null;
}
