import { Router } from 'express';
import type { DatabaseSync } from 'node:sqlite';
import { listCheckins } from '../db/checkins-repository.ts';
import { loadGameState, toGameResponse } from '../db/game-data.ts';
import { listActiveHabits } from '../db/habits-repository.ts';
import { localToday } from '../game/dates.ts';
import { plannedHabits } from '../game/engine.ts';
import { requireDate } from '../validation/validators.ts';

/** GET /api/today?date=YYYY-MM-DD – the day's planned habits with done-status, plus the game state. */
export function todayRouter(db: DatabaseSync): Router {
  const router = Router();

  router.get('/', (req, res) => {
    const date = requireDate(req.query.date ?? localToday());
    const checkins = listCheckins(db).filter((checkin) => checkin.date === date);
    const habits = plannedHabits(listActiveHabits(db), date).map((habit) => ({
      ...habit,
      done: checkins.some((checkin) => checkin.habitId === habit.id),
    }));
    res.json({
      date,
      habits,
      totalHabits: listActiveHabits(db).length,
      game: toGameResponse(loadGameState(db, localToday())),
    });
  });

  return router;
}
