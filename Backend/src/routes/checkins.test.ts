import { beforeEach, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import type { DatabaseSync } from 'node:sqlite';
import request from 'supertest';
import type { Express } from 'express';
import { createApp } from '../app.ts';
import { openDatabase } from '../db/database.ts';
import { createHabit } from '../db/habits-repository.ts';
import { addDays, localToday } from '../game/dates.ts';

describe('today and check-ins', () => {
  const today = localToday();
  const yesterday = addDays(today, -1);
  let db: DatabaseSync;
  let app: Express;
  let walkId: number;

  beforeEach(() => {
    db = openDatabase(':memory:');
    app = createApp(db);
    const weekAgo = addDays(today, -7);
    walkId = createHabit(db, { name: 'Gå en tur', emoji: '🚶', weekdays: '1234567' }, weekAgo).id;
    createHabit(db, { name: 'Drik vand', emoji: '💧', weekdays: '1234567' }, weekAgo);
  });

  test('GET /api/today lists the planned habits, not yet done', async () => {
    const res = await request(app).get(`/api/today?date=${today}`);
    assert.equal(res.status, 200);
    assert.equal(res.body.habits.length, 2);
    assert.equal(res.body.habits[0].done, false);
    assert.deepEqual(res.body.game.today, { planned: 2, done: 0, allDone: false });
  });

  test('checking in gives XP and the first-step badge; undo takes it back', async () => {
    const checked = await request(app).post('/api/checkins').send({ habitId: walkId, date: today });
    assert.equal(checked.status, 201);
    assert.equal(checked.body.game.totalXp, 10);
    assert.deepEqual(
      checked.body.newBadges.map((badge: { id: string }) => badge.id),
      ['first-step'],
    );

    const list = await request(app).get(`/api/today?date=${today}`);
    assert.equal(list.body.habits[0].done, true);

    const undone = await request(app).delete(`/api/checkins?habitId=${walkId}&date=${today}`);
    assert.equal(undone.status, 200);
    assert.equal(undone.body.game.totalXp, 0);
    assert.deepEqual(undone.body.game.badges, []);
  });

  test('checking in twice on the same day only counts once', async () => {
    await request(app).post('/api/checkins').send({ habitId: walkId, date: today });
    const again = await request(app).post('/api/checkins').send({ habitId: walkId, date: today });
    assert.equal(again.body.game.totalXp, 10);
    assert.deepEqual(again.body.newBadges, []);
  });

  test('yesterday is allowed, two days ago and tomorrow are not', async () => {
    const ok = await request(app).post('/api/checkins').send({ habitId: walkId, date: yesterday });
    assert.equal(ok.status, 201);
    for (const date of [addDays(today, -2), addDays(today, 1)]) {
      const res = await request(app).post('/api/checkins').send({ habitId: walkId, date });
      assert.equal(res.status, 400);
      assert.equal(res.body.error.message, 'Du kan kun krydse af for i dag og i går.');
    }
  });

  test('unknown habit gives 404, bad date gives 400', async () => {
    assert.equal(
      (await request(app).post('/api/checkins').send({ habitId: 999, date: today })).status,
      404,
    );
    assert.equal(
      (await request(app).post('/api/checkins').send({ habitId: walkId, date: 'i dag' })).status,
      400,
    );
  });

  test('a habit cannot be checked on a day it is not planned', async () => {
    const tomorrowWeekday = ((new Date(`${addDays(today, 1)}T00:00:00Z`).getUTCDay() + 6) % 7) + 1;
    const other = createHabit(
      db,
      { name: 'Kun én dag', emoji: null, weekdays: String(tomorrowWeekday) },
      addDays(today, -7),
    );
    const res = await request(app).post('/api/checkins').send({ habitId: other.id, date: today });
    assert.equal(res.status, 400);
  });

  test('deleting a habit also deletes its check-ins', async () => {
    await request(app).post('/api/checkins').send({ habitId: walkId, date: today });
    await request(app).delete(`/api/habits/${walkId}`);
    const game = await request(app).get(`/api/game?date=${today}`);
    assert.equal(game.body.totalXp, 0);
    assert.equal(game.body.totalCheckins, 0);
  });

  test('GET /api/game includes the next milestone', async () => {
    const res = await request(app).get(`/api/game?date=${today}`);
    assert.equal(res.status, 200);
    assert.deepEqual(res.body.nextMilestone, { label: 'Halvvejs', daysLeft: 33 });
  });
});

describe('/api/stats', () => {
  test('returns heatmap, key numbers and all 8 badges', async () => {
    const db = openDatabase(':memory:');
    const app = createApp(db);
    const today = localToday();
    const habit = createHabit(db, { name: 'Læs', emoji: '📖', weekdays: '1234567' }, today);
    await request(app).post('/api/checkins').send({ habitId: habit.id, date: today });

    const res = await request(app).get(`/api/stats?date=${today}`);
    assert.equal(res.status, 200);
    assert.equal(res.body.heatmap.length, 56);
    assert.equal(res.body.totalCheckins, 1);
    assert.equal(res.body.totalXp, 25);
    assert.deepEqual(res.body.mostCompletedHabit, { name: 'Læs', emoji: '📖', count: 1 });
    assert.equal(res.body.badges.length, 8);
    assert.equal(res.body.badges[0].earned, true);
    assert.equal(res.body.badges[1].earned, false);
  });
});
