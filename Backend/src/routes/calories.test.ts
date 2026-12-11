import { beforeEach, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import type { Express } from 'express';
import { createApp } from '../app.ts';
import { openDatabase } from '../db/database.ts';

const DATE = '2026-12-02';
const toast = { date: DATE, meal: 'breakfast', name: 'Rugbrød med ost', kcal: 320, proteinG: 14 };

describe('/api/calories', () => {
  let app: Express;

  beforeEach(async () => {
    app = createApp(openDatabase(':memory:'));
    await request(app).put('/api/settings').send({ betaCalories: true });
  });

  test('answers 404 FEATURE_DISABLED when the beta feature is off', async () => {
    await request(app).put('/api/settings').send({ betaCalories: false });
    const res = await request(app).get(`/api/calories/entries?date=${DATE}`);
    assert.equal(res.status, 404);
    assert.equal(res.body.error.code, 'FEATURE_DISABLED');
  });

  test('adds entries, sums the day and remembers the item', async () => {
    const created = await request(app).post('/api/calories/entries').send(toast);
    assert.equal(created.status, 201);
    await request(app)
      .post('/api/calories/entries')
      .send({ date: DATE, meal: 'snack', name: 'Æble', kcal: 80 });

    const day = await request(app).get(`/api/calories/entries?date=${DATE}`);
    assert.equal(day.body.entries.length, 2);
    assert.equal(day.body.totalKcal, 400);
    assert.equal(day.body.totalProteinG, 14);
    assert.equal(day.body.goal, null);

    const items = await request(app).get('/api/calories/items?q=rug');
    assert.deepEqual(
      items.body.map((item: { name: string }) => item.name),
      ['Rugbrød med ost'],
    );
  });

  test('edits and deletes an entry', async () => {
    const { body: entry } = await request(app).post('/api/calories/entries').send(toast);
    const edited = await request(app)
      .put(`/api/calories/entries/${entry.id}`)
      .send({ ...toast, kcal: 350 });
    assert.equal(edited.body.kcal, 350);
    assert.equal((await request(app).delete(`/api/calories/entries/${entry.id}`)).status, 204);
    assert.equal((await request(app).delete(`/api/calories/entries/${entry.id}`)).status, 404);
  });

  test('validates kcal, name and meal', async () => {
    for (const bad of [
      { ...toast, kcal: 5001 },
      { ...toast, kcal: 12.5 },
      { ...toast, name: '' },
      { ...toast, meal: 'brunch' },
    ]) {
      const res = await request(app).post('/api/calories/entries').send(bad);
      assert.equal(res.status, 400, JSON.stringify(bad));
    }
  });

  test('items can be added directly, and saving twice updates the numbers', async () => {
    await request(app).post('/api/calories/items').send({ name: 'Banan', kcal: 100 });
    const again = await request(app).post('/api/calories/items').send({ name: 'Banan', kcal: 105 });
    assert.equal(again.body.kcal, 105);
    assert.equal((await request(app).get('/api/calories/items')).body.length, 1);
  });

  test('data is kept when the feature is switched off and on again', async () => {
    await request(app).post('/api/calories/entries').send(toast);
    await request(app).put('/api/settings').send({ betaCalories: false });
    await request(app).put('/api/settings').send({ betaCalories: true });
    const day = await request(app).get(`/api/calories/entries?date=${DATE}`);
    assert.equal(day.body.entries.length, 1);
  });
});
