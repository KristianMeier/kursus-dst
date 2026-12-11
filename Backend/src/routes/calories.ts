import { Router, type NextFunction, type Request, type Response } from 'express';
import type { DatabaseSync } from 'node:sqlite';
import {
  createEntry,
  deleteEntry,
  findEntry,
  listEntries,
  saveItem,
  searchItems,
  updateEntry,
} from '../db/calories-repository.ts';
import { getSettings } from '../db/settings-repository.ts';
import { AppError, notFound } from '../validation/errors.ts';
import { validateFoodEntryInput, validateFoodItemInput } from '../validation/calorie-validation.ts';
import { requireDate, requireId } from '../validation/validators.ts';

/** The calorie counter is a beta feature: every route answers 404 while it is switched off. */
export function caloriesRouter(db: DatabaseSync): Router {
  const router = Router();

  router.use((_req: Request, _res: Response, next: NextFunction) => {
    if (!getSettings(db).betaCalories) {
      throw new AppError(404, 'FEATURE_DISABLED', 'Kalorietælleren er slået fra.');
    }
    next();
  });

  // "Mine varer"
  router.get('/items', (req, res) => {
    const query = typeof req.query.q === 'string' ? req.query.q.trim() : '';
    res.json(searchItems(db, query));
  });

  router.post('/items', (req, res) => {
    res.status(201).json(saveItem(db, validateFoodItemInput(req.body)));
  });

  // The food diary
  router.get('/entries', (req, res) => {
    const date = requireDate(req.query.date);
    const entries = listEntries(db, date);
    res.json({
      date,
      entries,
      totalKcal: entries.reduce((sum, entry) => sum + entry.kcal, 0),
      totalProteinG: entries.reduce((sum, entry) => sum + (entry.proteinG ?? 0), 0),
      goal: getSettings(db).caloriesGoal,
    });
  });

  router.post('/entries', (req, res) => {
    const input = validateFoodEntryInput(req.body);
    saveItem(db, input); // remember it under "Mine varer" so it can be picked next time
    res.status(201).json(createEntry(db, input));
  });

  router.put('/entries/:id', (req, res) => {
    const id = requireId(req.params.id);
    const input = validateFoodEntryInput(req.body);
    if (!findEntry(db, id)) throw notFound('Indgangen findes ikke.');
    res.json(updateEntry(db, id, input));
  });

  router.delete('/entries/:id', (req, res) => {
    if (!deleteEntry(db, requireId(req.params.id))) throw notFound('Indgangen findes ikke.');
    res.status(204).end();
  });

  return router;
}
