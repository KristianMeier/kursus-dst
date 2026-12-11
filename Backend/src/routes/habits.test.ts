import { beforeEach, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import type { Express } from 'express';
import { createApp } from '../app.ts';
import { openDatabase } from '../db/database.ts';

describe('/api/habits', () => {
  let app: Express;

  beforeEach(() => {
    app = createApp(openDatabase(':memory:'));
  });

  test('creates, lists, updates and deletes a habit', async () => {
    const created = await request(app)
      .post('/api/habits')
      .send({ name: '  Gå en tur ', emoji: '🚶', weekdays: '531' });
    assert.equal(created.status, 201);
    assert.equal(created.body.name, 'Gå en tur');
    assert.equal(created.body.weekdays, '135');

    const list = await request(app).get('/api/habits');
    assert.equal(list.body.length, 1);

    const updated = await request(app)
      .put(`/api/habits/${created.body.id}`)
      .send({ name: 'Løb en tur', emoji: null, weekdays: '1234567' });
    assert.equal(updated.status, 200);
    assert.equal(updated.body.name, 'Løb en tur');
    assert.equal(updated.body.emoji, null);

    const deleted = await request(app).delete(`/api/habits/${created.body.id}`);
    assert.equal(deleted.status, 204);
    assert.deepEqual((await request(app).get('/api/habits')).body, []);
  });

  test('rejects a name over 40 characters with a Danish message', async () => {
    const res = await request(app)
      .post('/api/habits')
      .send({ name: 'x'.repeat(41), weekdays: '1' });
    assert.equal(res.status, 400);
    assert.deepEqual(res.body, {
      error: { code: 'VALIDATION_ERROR', message: 'Navnet må højst være 40 tegn.' },
    });
  });

  test('rejects a missing name and missing weekdays', async () => {
    assert.equal((await request(app).post('/api/habits').send({ weekdays: '1' })).status, 400);
    assert.equal((await request(app).post('/api/habits').send({ name: 'A' })).status, 400);
    assert.equal(
      (await request(app).post('/api/habits').send({ name: 'A', weekdays: '8' })).status,
      400,
    );
  });

  test('allows at most 8 habits', async () => {
    for (let i = 1; i <= 8; i++) {
      const res = await request(app)
        .post('/api/habits')
        .send({ name: `Vane ${i}`, weekdays: '1' });
      assert.equal(res.status, 201);
    }
    const ninth = await request(app).post('/api/habits').send({ name: 'Vane 9', weekdays: '1' });
    assert.equal(ninth.status, 409);
    assert.equal(ninth.body.error.code, 'LIMIT_REACHED');
  });

  test('404 for unknown habits and 400 for bad ids', async () => {
    const body = { name: 'A', weekdays: '1' };
    assert.equal((await request(app).put('/api/habits/99').send(body)).status, 404);
    assert.equal((await request(app).delete('/api/habits/99')).status, 404);
    assert.equal((await request(app).delete('/api/habits/abc')).status, 400);
  });

  test('bad JSON gives a validation error', async () => {
    const res = await request(app)
      .post('/api/habits')
      .set('Content-Type', 'application/json')
      .send('{bad');
    assert.equal(res.status, 400);
    assert.equal(res.body.error.code, 'VALIDATION_ERROR');
  });
});
