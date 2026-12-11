/** All numbers that control the game. Change them here – the engine reads nothing else. */
export const GAME_CONFIG = {
  xpPerCheckin: 10,
  allDoneBonusXp: 15,
  /** Going from level n to n+1 costs xpPerLevelFactor × n XP. */
  xpPerLevelFactor: 50,
  /** Earn one freeze day for every this many days of streak. */
  daysPerFreeze: 7,
  maxFreezes: 2,
  /** The first check-in after a broken streak gives this many times the normal XP. */
  comebackMultiplier: 2,
  /** 66 days is the average time before a habit becomes automatic (Lally et al. 2009). */
  journeyStages: 66,
  /** How many days back a check-in may be made: 0 = only today, 1 = today and yesterday. */
  maxDaysBack: 1,
  /** Number of different habits needed for the "Samler" badge. */
  collectorHabitCount: 5,
} as const;
