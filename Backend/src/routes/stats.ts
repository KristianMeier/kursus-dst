import { Router } from 'express';
import type { DatabaseSync } from 'node:sqlite';
import { listCheckins } from '../db/checkins-repository.ts';
import { listActiveHabits, listAllHabits } from '../db/habits-repository.ts';
import { localToday } from '../game/dates.ts';
import { BADGES, computeGameState } from '../game/engine.ts';
import { buildHeatmap, mostCompletedHabit } from '../game/stats.ts';
import { requireDate } from '../validation/validators.ts';

/** GET /api/stats?date= – heatmap, key numbers and all badges (earned or not). */
export function statsRouter(db: DatabaseSync): Router {
  const router = Router();

  router.get('/', (req, res) => {
    const today = requireDate(req.query.date ?? localToday());
    const allHabits = listAllHabits(db);
    const checkins = listCheckins(db);
    const game = computeGameState(allHabits, checkins, today);
    const most = mostCompletedHabit(listActiveHabits(db), checkins);

    res.json({
      heatmap: buildHeatmap(allHabits, checkins, today),
      bestStreak: game.bestStreak,
      totalXp: game.totalXp,
      totalCheckins: game.totalCheckins,
      mostCompletedHabit: most
        ? { name: most.habit.name, emoji: most.habit.emoji, count: most.count }
        : null,
      badges: BADGES.map((badge) => ({ ...badge, earned: game.badges.includes(badge.id) })),
    });
  });

  return router;
}
