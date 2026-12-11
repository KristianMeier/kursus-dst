import { Router } from 'express';
import type { DatabaseSync } from 'node:sqlite';
import { clearAllData, exportAllData, seedDemoData } from '../db/admin.ts';
import { localToday } from '../game/dates.ts';
import { validationError } from '../validation/errors.ts';
import { requireBody } from '../validation/validators.ts';

/** POST /api/admin/seed and POST /api/admin/reset. */
export function adminRouter(db: DatabaseSync): Router {
  const router = Router();

  router.post('/seed', (_req, res) => {
    seedDemoData(db, localToday());
    res.json({ ok: true });
  });

  router.post('/reset', (req, res) => {
    if (requireBody(req.body).confirm !== 'NULSTIL') {
      throw validationError('Skriv NULSTIL for at bekræfte.');
    }
    clearAllData(db);
    res.json({ ok: true });
  });

  return router;
}

/** GET /api/export – all data as a JSON file download. */
export function exportRouter(db: DatabaseSync): Router {
  const router = Router();

  router.get('/', (_req, res) => {
    res.attachment(`vanerejsen-${localToday()}.json`);
    res.json(exportAllData(db));
  });

  return router;
}
