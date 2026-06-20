import request from 'supertest';
import BetterSqlite3 from 'better-sqlite3';
import { Express } from 'express';
import { createApp } from '../../src/createApp';
import { initSchema } from '../../src/database/database';

// ─── helpers ──────────────────────────────────────────────────────────────────

function buildTestApp(): { app: Express; db: BetterSqlite3.Database } {
  const db = new BetterSqlite3(':memory:');
  initSchema(db);
  return { app: createApp(db), db };
}

// ─── suite ────────────────────────────────────────────────────────────────────

describe('Todo REST API – Integration Tests', () => {
  let app: Express;
  let db: BetterSqlite3.Database;

  beforeEach(() => {
    ({ app, db } = buildTestApp());
  });

  afterEach(() => {
    db.close();
  });

  /** Convenience: POST /api/v1/todos with sensible defaults. */
  const seed = (overrides: Record<string, unknown> = {}) =>
    request(app)
      .post('/api/v1/todos')
      .send({ title: 'Default Todo', priority: 'medium', ...overrides });

  // ── Health ─────────────────────────────────────────────────────────────────

  describe('GET /health', () => {
    it('200 returns status ok', async () => {
      const res = await request(app).get('/health');
      expect(res.status).toBe(200);
      expect(res.body).toMatchObject({ status: 'ok' });
      expect(res.body.timestamp).toBeDefined();
    });
  });

  // ── GET /todos ─────────────────────────────────────────────────────────────

  describe('GET /api/v1/todos', () => {
    it('200 returns empty array when no todos exist', async () => {
      const res = await request(app).get('/api/v1/todos');
      expect(res.status).toBe(200);
      expect(res.body).toEqual({ success: true, data: [] });
    });

    it('200 returns all todos ordered by createdAt descending', async () => {
      await seed({ title: 'First' });
      await seed({ title: 'Second' });
      const res = await request(app).get('/api/v1/todos');
      expect(res.status).toBe(200);
      expect(res.body.data).toHaveLength(2);
      expect(res.body.data[0].title).toBe('Second');
    });

    it('200 filters by status=completed', async () => {
      const r = await seed({ title: 'Done' });
      await seed({ title: 'Active' });
      await request(app)
        .patch(`/api/v1/todos/${r.body.data.id as string}/status`)
        .send({ completed: true });

      const res = await request(app).get('/api/v1/todos?status=completed');
      expect(res.status).toBe(200);
      expect(res.body.data).toHaveLength(1);
      expect(res.body.data[0].completed).toBe(true);
    });

    it('200 filters by status=active', async () => {
      const r = await seed({ title: 'Done' });
      await seed({ title: 'Active' });
      await request(app)
        .patch(`/api/v1/todos/${r.body.data.id as string}/status`)
        .send({ completed: true });

      const res = await request(app).get('/api/v1/todos?status=active');
      expect(res.status).toBe(200);
      expect(res.body.data).toHaveLength(1);
      expect(res.body.data[0].completed).toBe(false);
    });

    it('200 filters by priority', async () => {
      await seed({ title: 'High priority', priority: 'high' });
      await seed({ title: 'Low priority', priority: 'low' });
      const res = await request(app).get('/api/v1/todos?priority=high');
      expect(res.status).toBe(200);
      expect(res.body.data).toHaveLength(1);
      expect(res.body.data[0].priority).toBe('high');
    });

    it('400 rejects invalid status query param', async () => {
      const res = await request(app).get('/api/v1/todos?status=invalid');
      expect(res.status).toBe(400);
      expect(res.body.error.code).toBe('VALIDATION_ERROR');
    });

    it('400 rejects invalid priority query param', async () => {
      const res = await request(app).get('/api/v1/todos?priority=urgent');
      expect(res.status).toBe(400);
      expect(res.body.error.code).toBe('VALIDATION_ERROR');
    });
  });

  // ── GET /todos/:id ─────────────────────────────────────────────────────────

  describe('GET /api/v1/todos/:id', () => {
    it('200 returns the correct todo', async () => {
      const createRes = await seed({ title: 'Find me', description: 'detail' });
      const { id } = createRes.body.data as { id: string };

      const res = await request(app).get(`/api/v1/todos/${id}`);
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toMatchObject({ id, title: 'Find me', description: 'detail' });
    });

    it('404 when todo does not exist', async () => {
      const res = await request(app).get('/api/v1/todos/00000000-0000-0000-0000-000000000000');
      expect(res.status).toBe(404);
      expect(res.body.error.code).toBe('NOT_FOUND');
      expect(res.body.success).toBe(false);
    });

    it('400 when id is not a valid UUID', async () => {
      const res = await request(app).get('/api/v1/todos/not-a-uuid');
      expect(res.status).toBe(400);
      expect(res.body.error.code).toBe('VALIDATION_ERROR');
    });
  });

  // ── POST /todos ────────────────────────────────────────────────────────────

  describe('POST /api/v1/todos', () => {
    it('201 creates a todo with all provided fields', async () => {
      const res = await seed({ title: 'Buy milk', description: 'Organic 2L', priority: 'high' });
      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.message).toBe('Todo created successfully');
      expect(res.body.data).toMatchObject({
        title: 'Buy milk',
        description: 'Organic 2L',
        priority: 'high',
        completed: false,
      });
      expect(res.body.data.id).toBeDefined();
      expect(res.body.data.createdAt).toBeDefined();
      expect(res.body.data.updatedAt).toBeDefined();
    });

    it('201 applies default priority=medium when omitted', async () => {
      const res = await request(app).post('/api/v1/todos').send({ title: 'No priority' });
      expect(res.status).toBe(201);
      expect(res.body.data.priority).toBe('medium');
    });

    it('201 trims leading and trailing whitespace from title', async () => {
      const res = await request(app).post('/api/v1/todos').send({ title: '  Trimmed  ' });
      expect(res.status).toBe(201);
      expect(res.body.data.title).toBe('Trimmed');
    });

    it('201 does not include description when omitted', async () => {
      const res = await request(app).post('/api/v1/todos').send({ title: 'No desc' });
      expect(res.status).toBe(201);
      expect(res.body.data.description).toBeUndefined();
    });

    it('400 when title is missing', async () => {
      const res = await request(app).post('/api/v1/todos').send({ priority: 'low' });
      expect(res.status).toBe(400);
      expect(res.body.error.code).toBe('VALIDATION_ERROR');
      expect(res.body.error.details).toBeInstanceOf(Array);
    });

    it('400 when title is whitespace-only (trim → empty)', async () => {
      const res = await request(app).post('/api/v1/todos').send({ title: '   ' });
      expect(res.status).toBe(400);
      expect(res.body.error.code).toBe('VALIDATION_ERROR');
    });

    it('400 when title exceeds 200 characters', async () => {
      const res = await request(app)
        .post('/api/v1/todos')
        .send({ title: 'a'.repeat(201) });
      expect(res.status).toBe(400);
    });

    it('400 when priority is an invalid value', async () => {
      const res = await request(app)
        .post('/api/v1/todos')
        .send({ title: 'Test', priority: 'urgent' });
      expect(res.status).toBe(400);
    });
  });

  // ── PUT /todos/:id ─────────────────────────────────────────────────────────

  describe('PUT /api/v1/todos/:id', () => {
    it('200 fully replaces a todo', async () => {
      const createRes = await seed({ title: 'Original', priority: 'low' });
      const { id } = createRes.body.data as { id: string };

      const res = await request(app).put(`/api/v1/todos/${id}`).send({
        title: 'Updated title',
        description: 'New description',
        priority: 'high',
        completed: true,
      });
      expect(res.status).toBe(200);
      expect(res.body.data).toMatchObject({
        id,
        title: 'Updated title',
        description: 'New description',
        priority: 'high',
        completed: true,
      });
    });

    it('200 clears description when omitted from PUT body', async () => {
      const createRes = await seed({ title: 'Has desc', description: 'Old desc' });
      const { id } = createRes.body.data as { id: string };

      const res = await request(app).put(`/api/v1/todos/${id}`).send({
        title: 'No desc now',
        priority: 'medium',
        completed: false,
      });
      expect(res.status).toBe(200);
      expect(res.body.data.description).toBeUndefined();
    });

    it('404 when todo does not exist', async () => {
      const res = await request(app)
        .put('/api/v1/todos/00000000-0000-0000-0000-000000000000')
        .send({ title: 'Ghost', priority: 'low', completed: false });
      expect(res.status).toBe(404);
      expect(res.body.error.code).toBe('NOT_FOUND');
    });

    it('400 when title is missing', async () => {
      const createRes = await seed();
      const { id } = createRes.body.data as { id: string };
      const res = await request(app)
        .put(`/api/v1/todos/${id}`)
        .send({ priority: 'low', completed: false });
      expect(res.status).toBe(400);
    });

    it('400 when completed is missing', async () => {
      const createRes = await seed();
      const { id } = createRes.body.data as { id: string };
      const res = await request(app)
        .put(`/api/v1/todos/${id}`)
        .send({ title: 'Test', priority: 'low' });
      expect(res.status).toBe(400);
    });

    it('400 when id is an invalid UUID', async () => {
      const res = await request(app)
        .put('/api/v1/todos/bad-id')
        .send({ title: 'Test', priority: 'low', completed: false });
      expect(res.status).toBe(400);
      expect(res.body.error.code).toBe('VALIDATION_ERROR');
    });
  });

  // ── PATCH /todos/:id/status ────────────────────────────────────────────────

  describe('PATCH /api/v1/todos/:id/status', () => {
    it('200 marks a todo as completed', async () => {
      const createRes = await seed();
      const { id } = createRes.body.data as { id: string };

      const res = await request(app)
        .patch(`/api/v1/todos/${id}/status`)
        .send({ completed: true });
      expect(res.status).toBe(200);
      expect(res.body.data.completed).toBe(true);
      expect(res.body.message).toBe('Todo status updated successfully');
    });

    it('200 marks a todo back as active', async () => {
      const createRes = await seed();
      const { id } = createRes.body.data as { id: string };
      await request(app).patch(`/api/v1/todos/${id}/status`).send({ completed: true });

      const res = await request(app)
        .patch(`/api/v1/todos/${id}/status`)
        .send({ completed: false });
      expect(res.status).toBe(200);
      expect(res.body.data.completed).toBe(false);
    });

    it('200 updates the updatedAt timestamp', async () => {
      const createRes = await seed();
      const { id, createdAt } = createRes.body.data as { id: string; createdAt: string };

      await new Promise((r) => setTimeout(r, 5));
      const res = await request(app)
        .patch(`/api/v1/todos/${id}/status`)
        .send({ completed: true });
      expect(res.body.data.updatedAt).not.toBe(createdAt);
    });

    it('404 when todo does not exist', async () => {
      const res = await request(app)
        .patch('/api/v1/todos/00000000-0000-0000-0000-000000000000/status')
        .send({ completed: true });
      expect(res.status).toBe(404);
      expect(res.body.error.code).toBe('NOT_FOUND');
    });

    it('400 when completed field is missing', async () => {
      const createRes = await seed();
      const { id } = createRes.body.data as { id: string };
      const res = await request(app).patch(`/api/v1/todos/${id}/status`).send({});
      expect(res.status).toBe(400);
      expect(res.body.error.code).toBe('VALIDATION_ERROR');
    });

    it('400 when id is an invalid UUID', async () => {
      const res = await request(app)
        .patch('/api/v1/todos/not-valid/status')
        .send({ completed: true });
      expect(res.status).toBe(400);
    });
  });

  // ── DELETE /todos/:id ──────────────────────────────────────────────────────

  describe('DELETE /api/v1/todos/:id', () => {
    it('204 deletes an existing todo with no body', async () => {
      const createRes = await seed({ title: 'Delete me' });
      const { id } = createRes.body.data as { id: string };

      const res = await request(app).delete(`/api/v1/todos/${id}`);
      expect(res.status).toBe(204);
      expect(res.body).toEqual({});
    });

    it('404 when querying a deleted todo', async () => {
      const createRes = await seed();
      const { id } = createRes.body.data as { id: string };
      await request(app).delete(`/api/v1/todos/${id}`);

      const getRes = await request(app).get(`/api/v1/todos/${id}`);
      expect(getRes.status).toBe(404);
    });

    it('404 when todo does not exist', async () => {
      const res = await request(app).delete('/api/v1/todos/00000000-0000-0000-0000-000000000000');
      expect(res.status).toBe(404);
      expect(res.body.error.code).toBe('NOT_FOUND');
    });

    it('400 when id is not a valid UUID', async () => {
      const res = await request(app).delete('/api/v1/todos/invalid-id');
      expect(res.status).toBe(400);
      expect(res.body.error.code).toBe('VALIDATION_ERROR');
    });
  });

  // ── Unknown routes ─────────────────────────────────────────────────────────

  describe('Unknown routes', () => {
    it('404 returns ROUTE_NOT_FOUND for unknown API paths', async () => {
      const res = await request(app).get('/api/v1/unknown-endpoint');
      expect(res.status).toBe(404);
      expect(res.body.error.code).toBe('ROUTE_NOT_FOUND');
    });

    it('404 returns ROUTE_NOT_FOUND for root unknown path', async () => {
      const res = await request(app).get('/not-found');
      expect(res.status).toBe(404);
      expect(res.body.error.code).toBe('ROUTE_NOT_FOUND');
    });
  });
});
