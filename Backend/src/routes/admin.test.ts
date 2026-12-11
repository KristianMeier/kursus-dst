import { beforeEach, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import type { DatabaseSync } from 'node:sqlite';
import request from 'supertest';
import type { Express } from 'express';
import { createApp } from '../app.ts';
import { seedDemoData } from '../db/admin.ts';
import { openDatabase } from '../db/database.ts';
import { localToday } from '../game/dates.ts';
import { computeGameState } from '../game/engine.ts';
import { listCheckins } from '../db/checkins-repository.ts';
import { listAllHabits } from '../db/habits-repository.ts';

describe('demo data', () => {
  test('has 4 habits, a broken streak with comeback, and today left open', () => {
    const db = openDatabase(':memory:');
    const today = '2026-12-02';
    seedDemoData(db, today);
    const habits = listAllHabits(db);
    const checkins = listCheckins(db);
    assert.equal(habits.length, 4);
    assert.equal(checkins[0].date, '2026-11-12'); // 21 days including today

    const game = computeGameState(habits, checkins, today);
    assert.equal(game.streak, 13);
    assert.equal(game.stage, 19);
    assert.equal(game.freezes, 1);
    assert.deepEqual(game.today, { planned: 3, done: 1, allDone: false });
    for (const badge of ['first-step', 'one-week', 'perfect-day', 'comeback'] as const) {
      assert.ok(game.badges.includes(badge), badge);
    }
  });

  test('replaces existing data', () => {
    const db = openDatabase(':memory:');
    seedDemoData(db, localToday());
    seedDemoData(db, localToday());
    assert.equal(listAllHabits(db).length, 4);
  });
});

describe('/api/settings, /api/admin and /api/export', () => {
  let db: DatabaseSync;
  let app: Express;

  beforeEach(() => {
    db = openDatabase(':memory:');
    app = createApp(db);
  });

  test('settings start with beta off and can be changed', async () => {
    assert.deepEqual((await request(app).get('/api/settings')).body, {
      betaCalories: false,
      caloriesGoal: null,
    });
    const saved = await request(app).put('/api/settings').send({ betaCalories: true });
    assert.deepEqual(saved.body, { betaCalories: true, caloriesGoal: null });
    const goal = await request(app).put('/api/settings').send({ caloriesGoal: 2000 });
    assert.deepEqual(goal.body, { betaCalories: true, caloriesGoal: 2000 });
    const cleared = await request(app).put('/api/settings').send({ caloriesGoal: null });
    assert.equal(cleared.body.caloriesGoal, null);
  });

  test('settings are validated', async () => {
    assert.equal(
      (await request(app).put('/api/settings').send({ betaCalories: 'ja' })).status,
      400,
    );
    assert.equal((await request(app).put('/api/settings').send({ caloriesGoal: 5 })).status, 400);
    assert.equal(
      (await request(app).put('/api/settings').send({ caloriesGoal: 2000.5 })).status,
      400,
    );
  });

  test('seed loads demo data', async () => {
    const res = await request(app).post('/api/admin/seed');
    assert.equal(res.status, 200);
    assert.equal((await request(app).get('/api/habits')).body.length, 4);
  });

  test('reset needs the word NULSTIL', async () => {
    await request(app).post('/api/admin/seed');
    const wrong = await request(app).post('/api/admin/reset').send({ confirm: 'nulstil' });
    assert.equal(wrong.status, 400);
    assert.equal(wrong.body.error.message, 'Skriv NULSTIL for at bekræfte.');

    const ok = await request(app).post('/api/admin/reset').send({ confirm: 'NULSTIL' });
    assert.equal(ok.status, 200);
    assert.deepEqual((await request(app).get('/api/habits')).body, []);
  });

  test('export downloads all data as JSON', async () => {
    await request(app).post('/api/admin/seed');
    const res = await request(app).get('/api/export');
    assert.equal(res.status, 200);
    assert.match(String(res.headers['content-disposition']), /attachment; filename="?vanerejsen-/);
    assert.equal(res.body.habits.length, 4);
    assert.ok(res.body.checkins.length > 20);
    assert.deepEqual(res.body.foodEntries, []);
  });
});
