import express from 'express';
import type { DatabaseSync } from 'node:sqlite';
import { adminRouter, exportRouter } from './routes/admin.ts';
import { caloriesRouter } from './routes/calories.ts';
import { checkinsRouter } from './routes/checkins.ts';
import { errorHandler, notFoundHandler } from './routes/errors.ts';
import { gameRouter } from './routes/game.ts';
import { habitsRouter } from './routes/habits.ts';
import { healthRouter } from './routes/health.ts';
import { settingsRouter } from './routes/settings.ts';
import { statsRouter } from './routes/stats.ts';
import { todayRouter } from './routes/today.ts';

/** Builds the Express app. Kept apart from server.ts so tests can use it with an in-memory db. */
export function createApp(db: DatabaseSync): express.Express {
  const app = express();
  app.use(express.json());

  app.use('/api/health', healthRouter());
  app.use('/api/habits', habitsRouter(db));
  app.use('/api/today', todayRouter(db));
  app.use('/api/checkins', checkinsRouter(db));
  app.use('/api/game', gameRouter(db));
  app.use('/api/stats', statsRouter(db));
  app.use('/api/settings', settingsRouter(db));
  app.use('/api/admin', adminRouter(db));
  app.use('/api/export', exportRouter(db));
  app.use('/api/calories', caloriesRouter(db));

  app.use('/api', notFoundHandler);
  app.use(errorHandler);
  return app;
}
