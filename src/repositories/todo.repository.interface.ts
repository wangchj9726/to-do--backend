import { Todo, CreateTodoDto, UpdateTodoDto, TodoQueryParams } from '../types/todo.types';

export interface ITodoRepository {
  findAll(query: TodoQueryParams): Promise<Todo[]>;
  findById(id: string): Promise<Todo | null>;
  create(dto: CreateTodoDto): Promise<Todo>;
  update(id: string, dto: UpdateTodoDto): Promise<Todo | null>;
  patchStatus(id: string, completed: boolean): Promise<Todo | null>;
  delete(id: string): Promise<boolean>;
}
