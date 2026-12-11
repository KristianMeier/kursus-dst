import { Router } from 'express';
import type { DatabaseSync } from 'node:sqlite';
import { loadGameState, toGameResponse } from '../db/game-data.ts';
import { localToday } from '../game/dates.ts';
import { requireDate } from '../validation/validators.ts';

/** GET /api/game?date= – XP, level, streak, freeze days, stage and badges. */
export function gameRouter(db: DatabaseSync): Router {
  const router = Router();

  router.get('/', (req, res) => {
    const today = requireDate(req.query.date ?? localToday());
    res.json(toGameResponse(loadGameState(db, today)));
  });

  return router;
}
