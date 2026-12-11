import { Router } from 'express';
import type { DatabaseSync } from 'node:sqlite';
import {
  createHabit,
  deleteHabit,
  findHabit,
  listActiveHabits,
  updateHabit,
} from '../db/habits-repository.ts';
import { localToday } from '../game/dates.ts';
import { AppError, notFound } from '../validation/errors.ts';
import { MAX_ACTIVE_HABITS, validateHabitInput } from '../validation/habit-validation.ts';
import { requireId } from '../validation/validators.ts';

export function habitsRouter(db: DatabaseSync): Router {
  const router = Router();

  router.get('/', (_req, res) => {
    res.json(listActiveHabits(db));
  });

  router.post('/', (req, res) => {
    const input = validateHabitInput(req.body);
    if (listActiveHabits(db).length >= MAX_ACTIVE_HABITS) {
      throw new AppError(409, 'LIMIT_REACHED', `Du kan højst have ${MAX_ACTIVE_HABITS} vaner.`);
    }
    res.status(201).json(createHabit(db, input, localToday()));
  });

  router.put('/:id', (req, res) => {
    const id = requireId(req.params.id);
    const input = validateHabitInput(req.body);
    if (!findHabit(db, id)) throw notFound('Vanen findes ikke.');
    res.json(updateHabit(db, id, input));
  });

  router.delete('/:id', (req, res) => {
    const id = requireId(req.params.id);
    if (!deleteHabit(db, id)) throw notFound('Vanen findes ikke.');
    res.status(204).end();
  });

  return router;
}
