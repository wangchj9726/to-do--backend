import BetterSqlite3 from 'better-sqlite3';
import { randomUUID } from 'crypto';
import { ITodoRepository } from './todo.repository.interface';
import { Todo, CreateTodoDto, UpdateTodoDto, TodoQueryParams, Priority } from '../types/todo.types';

interface TodoRow {
  id: string;
  title: string;
  description: string | null;
  completed: number;
  priority: string;
  created_at: string;
  updated_at: string;
}

function rowToTodo(row: TodoRow): Todo {
  return {
    id: row.id,
    title: row.title,
    description: row.description ?? undefined,
    completed: row.completed === 1,
    priority: row.priority as Priority,
    createdAt: new Date(row.created_at),
    updatedAt: new Date(row.updated_at),
  };
}

export class TodoSqliteRepository implements ITodoRepository {
  constructor(private readonly db: BetterSqlite3.Database) {}

  async findAll(query: TodoQueryParams): Promise<Todo[]> {
    const conditions: string[] = [];
    const params: unknown[] = [];

    if (query.status === 'completed') {
      conditions.push('completed = 1');
    } else if (query.status === 'active') {
      conditions.push('completed = 0');
    }

    if (query.priority) {
      conditions.push('priority = ?');
      params.push(query.priority);
    }

    const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const rows = this.db
      .prepare<unknown[], TodoRow>(`SELECT * FROM todos ${where} ORDER BY created_at DESC`)
      .all(params);
    return rows.map(rowToTodo);
  }

  async findById(id: string): Promise<Todo | null> {
    const row = this.db.prepare<[string], TodoRow>('SELECT * FROM todos WHERE id = ?').get(id);
    return row ? rowToTodo(row) : null;
  }

  async create(dto: CreateTodoDto): Promise<Todo> {
    const now = new Date();
    const todo: Todo = {
      id: randomUUID(),
      title: dto.title,
      description: dto.description,
      completed: false,
      priority: dto.priority ?? 'medium',
      createdAt: now,
      updatedAt: now,
    };

    this.db
      .prepare(
        `INSERT INTO todos (id, title, description, completed, priority, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
      )
      .run(
        todo.id,
        todo.title,
        todo.description ?? null,
        0,
        todo.priority,
        todo.createdAt.toISOString(),
        todo.updatedAt.toISOString(),
      );

    return todo;
  }

  async update(id: string, dto: UpdateTodoDto): Promise<Todo | null> {
    const now = new Date();
    const result = this.db
      .prepare(
        `UPDATE todos SET title = ?, description = ?, priority = ?, completed = ?, updated_at = ?
         WHERE id = ?`,
      )
      .run(dto.title, dto.description ?? null, dto.priority, dto.completed ? 1 : 0, now.toISOString(), id);

    if (!result.changes) return null;
    return this.findById(id);
  }

  async patchStatus(id: string, completed: boolean): Promise<Todo | null> {
    const now = new Date();
    const result = this.db
      .prepare('UPDATE todos SET completed = ?, updated_at = ? WHERE id = ?')
      .run(completed ? 1 : 0, now.toISOString(), id);

    if (!result.changes) return null;
    return this.findById(id);
  }

  async delete(id: string): Promise<boolean> {
    const result = this.db.prepare('DELETE FROM todos WHERE id = ?').run(id);
    return result.changes > 0;
  }
}
