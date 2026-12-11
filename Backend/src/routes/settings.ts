import { Router } from 'express';
import type { DatabaseSync } from 'node:sqlite';
import { getSettings, saveSettings } from '../db/settings-repository.ts';
import { validateSettingsInput } from '../validation/settings-validation.ts';

/** GET/PUT /api/settings – beta features and the calorie goal. */
export function settingsRouter(db: DatabaseSync): Router {
  const router = Router();

  router.get('/', (_req, res) => {
    res.json(getSettings(db));
  });

  router.put('/', (req, res) => {
    res.json(saveSettings(db, validateSettingsInput(req.body)));
  });

  return router;
}
