import { Router } from 'express';
import type { DatabaseSync } from 'node:sqlite';
import { addCheckin, removeCheckin } from '../db/checkins-repository.ts';
import { badgeDetails, loadGameState, toGameResponse } from '../db/game-data.ts';
import { findHabit } from '../db/habits-repository.ts';
import { localToday } from '../game/dates.ts';
import { canCheckIn, isPlanned, newBadges } from '../game/engine.ts';
import { notFound, validationError } from '../validation/errors.ts';
import { requireBody, requireDate, requireId } from '../validation/validators.ts';

/** Checks that the habit exists and that the date is inside the allowed window. */
function validateCheckin(db: DatabaseSync, habitIdValue: unknown, dateValue: unknown) {
  const habitId = requireId(habitIdValue, 'Vanens id');
  const date = requireDate(dateValue);
  const habit = findHabit(db, habitId);
  if (!habit) throw notFound('Vanen findes ikke.');
  if (!canCheckIn(date, localToday())) {
    throw validationError('Du kan kun krydse af for i dag og i går.');
  }
  return { habit, date };
}

export function checkinsRouter(db: DatabaseSync): Router {
  const router = Router();

  // POST /api/checkins { habitId, date } → updated game state + any new badges
  router.post('/', (req, res) => {
    const body = requireBody(req.body);
    const { habit, date } = validateCheckin(db, body.habitId, body.date);
    if (!isPlanned(habit, date)) {
      throw validationError('Vanen er ikke planlagt den dag.');
    }
    const today = localToday();
    const before = loadGameState(db, today);
    addCheckin(db, habit.id, date);
    const after = loadGameState(db, today);
    res.status(201).json({
      game: toGameResponse(after),
      newBadges: badgeDetails(newBadges(before, after)),
    });
  });

  // DELETE /api/checkins?habitId=&date= → undo
  router.delete('/', (req, res) => {
    const { habit, date } = validateCheckin(db, req.query.habitId, req.query.date);
    removeCheckin(db, habit.id, date);
    res.json({ game: toGameResponse(loadGameState(db, localToday())) });
  });

  return router;
}
