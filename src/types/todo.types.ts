export type Priority = 'low' | 'medium' | 'high';

export interface Todo {
  id: string;
  title: string;
  description?: string;
  completed: boolean;
  priority: Priority;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateTodoDto {
  title: string;
  description?: string;
  priority?: Priority;
}

export interface UpdateTodoDto {
  title: string;
  description?: string;
  priority: Priority;
  completed: boolean;
}

export interface PatchTodoStatusDto {
  completed: boolean;
}

export interface TodoQueryParams {
  status?: 'completed' | 'active';
  priority?: Priority;
}
