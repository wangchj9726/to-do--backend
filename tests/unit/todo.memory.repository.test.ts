import { TodoMemoryRepository } from '../../src/repositories/todo.memory.repository';

describe('TodoMemoryRepository', () => {
  let repo: TodoMemoryRepository;

  beforeEach(() => {
    repo = new TodoMemoryRepository();
  });

  describe('create', () => {
    it('stores and returns a new todo with generated id and timestamps', async () => {
      const todo = await repo.create({ title: 'Test', priority: 'high' });
      expect(todo.id).toBeDefined();
      expect(todo.title).toBe('Test');
      expect(todo.priority).toBe('high');
      expect(todo.completed).toBe(false);
      expect(todo.createdAt).toBeInstanceOf(Date);
      expect(todo.updatedAt).toBeInstanceOf(Date);
    });

    it('defaults priority to medium when not provided', async () => {
      const todo = await repo.create({ title: 'No priority' });
      expect(todo.priority).toBe('medium');
    });

    it('stores description when provided', async () => {
      const todo = await repo.create({ title: 'Has desc', description: 'details' });
      expect(todo.description).toBe('details');
    });
  });

  describe('findAll', () => {
    it('returns empty array when store is empty', async () => {
      const todos = await repo.findAll({});
      expect(todos).toEqual([]);
    });

    it('returns all todos ordered by createdAt descending', async () => {
      await repo.create({ title: 'First' });
      await new Promise((r) => setTimeout(r, 2)); // ensure distinct timestamps
      await repo.create({ title: 'Second' });
      const todos = await repo.findAll({});
      expect(todos).toHaveLength(2);
      expect(todos[0].title).toBe('Second');
    });

    it('filters completed todos by status=completed', async () => {
      const t = await repo.create({ title: 'Done' });
      await repo.create({ title: 'Active' });
      await repo.patchStatus(t.id, true);
      const todos = await repo.findAll({ status: 'completed' });
      expect(todos).toHaveLength(1);
      expect(todos[0].completed).toBe(true);
    });

    it('filters active todos by status=active', async () => {
      const t = await repo.create({ title: 'Done' });
      await repo.create({ title: 'Active' });
      await repo.patchStatus(t.id, true);
      const todos = await repo.findAll({ status: 'active' });
      expect(todos).toHaveLength(1);
      expect(todos[0].completed).toBe(false);
    });

    it('filters todos by priority', async () => {
      await repo.create({ title: 'High', priority: 'high' });
      await repo.create({ title: 'Low', priority: 'low' });
      const todos = await repo.findAll({ priority: 'high' });
      expect(todos).toHaveLength(1);
      expect(todos[0].priority).toBe('high');
    });
  });

  describe('findById', () => {
    it('returns a todo by id', async () => {
      const created = await repo.create({ title: 'Find me' });
      const found = await repo.findById(created.id);
      expect(found).not.toBeNull();
      expect(found?.id).toBe(created.id);
    });

    it('returns null when id does not exist', async () => {
      const found = await repo.findById('non-existent-id');
      expect(found).toBeNull();
    });
  });

  describe('update', () => {
    it('updates all fields and returns the updated todo', async () => {
      const created = await repo.create({ title: 'Original', priority: 'low' });
      const updated = await repo.update(created.id, {
        title: 'Updated',
        description: 'New desc',
        priority: 'high',
        completed: true,
      });
      expect(updated).not.toBeNull();
      expect(updated?.title).toBe('Updated');
      expect(updated?.priority).toBe('high');
      expect(updated?.completed).toBe(true);
      expect(updated?.updatedAt.getTime()).toBeGreaterThanOrEqual(created.updatedAt.getTime());
    });

    it('returns null when todo does not exist', async () => {
      const result = await repo.update('missing-id', {
        title: 'Ghost',
        priority: 'low',
        completed: false,
      });
      expect(result).toBeNull();
    });
  });

  describe('patchStatus', () => {
    it('marks a todo as completed', async () => {
      const created = await repo.create({ title: 'Test' });
      const updated = await repo.patchStatus(created.id, true);
      expect(updated?.completed).toBe(true);
    });

    it('marks a todo as active', async () => {
      const created = await repo.create({ title: 'Test' });
      await repo.patchStatus(created.id, true);
      const updated = await repo.patchStatus(created.id, false);
      expect(updated?.completed).toBe(false);
    });

    it('returns null when todo does not exist', async () => {
      const result = await repo.patchStatus('missing', true);
      expect(result).toBeNull();
    });
  });

  describe('delete', () => {
    it('deletes a todo and returns true', async () => {
      const created = await repo.create({ title: 'Delete me' });
      const deleted = await repo.delete(created.id);
      expect(deleted).toBe(true);
      expect(await repo.findById(created.id)).toBeNull();
    });

    it('returns false when todo does not exist', async () => {
      const deleted = await repo.delete('non-existent');
      expect(deleted).toBe(false);
    });
  });
});
