import { test } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { createApp } from './app.ts';
import { openDatabase } from './db/database.ts';

test('GET /api/health answers ok', async () => {
  const app = createApp(openDatabase(':memory:'));
  const res = await request(app).get('/api/health');
  assert.equal(res.status, 200);
  assert.deepEqual(res.body, { ok: true });
});

test('unknown api route gives 404 in the error format', async () => {
  const app = createApp(openDatabase(':memory:'));
  const res = await request(app).get('/api/nope');
  assert.equal(res.status, 404);
  assert.equal(res.body.error.code, 'NOT_FOUND');
});
