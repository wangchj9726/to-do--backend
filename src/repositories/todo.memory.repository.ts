import { randomUUID } from 'crypto';
import { ITodoRepository } from './todo.repository.interface';
import { Todo, CreateTodoDto, UpdateTodoDto, TodoQueryParams } from '../types/todo.types';

export class TodoMemoryRepository implements ITodoRepository {
  private readonly store: Map<string, Todo> = new Map();

  async findAll(query: TodoQueryParams): Promise<Todo[]> {
    let todos = Array.from(this.store.values());

    if (query.status === 'completed') {
      todos = todos.filter((t) => t.completed);
    } else if (query.status === 'active') {
      todos = todos.filter((t) => !t.completed);
    }

    if (query.priority) {
      todos = todos.filter((t) => t.priority === query.priority);
    }

    return todos.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  async findById(id: string): Promise<Todo | null> {
    return this.store.get(id) ?? null;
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
    this.store.set(todo.id, todo);
    return todo;
  }

  async update(id: string, dto: UpdateTodoDto): Promise<Todo | null> {
    const existing = this.store.get(id);
    if (!existing) return null;

    const updated: Todo = {
      ...existing,
      title: dto.title,
      description: dto.description,
      priority: dto.priority,
      completed: dto.completed,
      updatedAt: new Date(),
    };
    this.store.set(id, updated);
    return updated;
  }

  async patchStatus(id: string, completed: boolean): Promise<Todo | null> {
    const existing = this.store.get(id);
    if (!existing) return null;

    const updated: Todo = { ...existing, completed, updatedAt: new Date() };
    this.store.set(id, updated);
    return updated;
  }

  async delete(id: string): Promise<boolean> {
    return this.store.delete(id);
  }
}
