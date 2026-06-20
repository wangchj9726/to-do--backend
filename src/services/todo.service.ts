import { ITodoRepository } from '../repositories/todo.repository.interface';
import { Todo, CreateTodoDto, UpdateTodoDto, PatchTodoStatusDto, TodoQueryParams } from '../types/todo.types';
import { AppError } from '../utils/AppError';

export class TodoService {
  constructor(private readonly repo: ITodoRepository) {}

  async getAll(query: TodoQueryParams): Promise<Todo[]> {
    return this.repo.findAll(query);
  }

  async getById(id: string): Promise<Todo> {
    const todo = await this.repo.findById(id);
    if (!todo) throw AppError.notFound('Todo');
    return todo;
  }

  async create(dto: CreateTodoDto): Promise<Todo> {
    return this.repo.create(dto);
  }

  async update(id: string, dto: UpdateTodoDto): Promise<Todo> {
    const todo = await this.repo.update(id, dto);
    if (!todo) throw AppError.notFound('Todo');
    return todo;
  }

  async patchStatus(id: string, dto: PatchTodoStatusDto): Promise<Todo> {
    const todo = await this.repo.patchStatus(id, dto.completed);
    if (!todo) throw AppError.notFound('Todo');
    return todo;
  }

  async delete(id: string): Promise<void> {
    const deleted = await this.repo.delete(id);
    if (!deleted) throw AppError.notFound('Todo');
  }
}
