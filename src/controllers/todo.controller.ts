import { Request, Response, NextFunction } from 'express';
import { TodoService } from '../services/todo.service';
import { sendSuccess } from '../utils/response.util';
import {
  CreateTodoSchema,
  UpdateTodoSchema,
  PatchTodoStatusSchema,
  TodoQuerySchema,
} from '../schemas/todo.schema';

export class TodoController {
  constructor(private readonly service: TodoService) {}

  getAll = async (
    req: Request<object, object, object, TodoQuerySchema['query']>,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const todos = await this.service.getAll(req.query);
      sendSuccess(res, todos);
    } catch (err) {
      next(err);
    }
  };

  getById = async (
    req: Request<{ id: string }>,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const todo = await this.service.getById(req.params.id);
      sendSuccess(res, todo);
    } catch (err) {
      next(err);
    }
  };

  create = async (
    req: Request<object, object, CreateTodoSchema['body']>,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const todo = await this.service.create(req.body);
      sendSuccess(res, todo, { statusCode: 201, message: 'Todo created successfully' });
    } catch (err) {
      next(err);
    }
  };

  update = async (
    req: Request<UpdateTodoSchema['params'], object, UpdateTodoSchema['body']>,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const todo = await this.service.update(req.params.id, req.body);
      sendSuccess(res, todo, { message: 'Todo updated successfully' });
    } catch (err) {
      next(err);
    }
  };

  patchStatus = async (
    req: Request<PatchTodoStatusSchema['params'], object, PatchTodoStatusSchema['body']>,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const todo = await this.service.patchStatus(req.params.id, req.body);
      sendSuccess(res, todo, { message: 'Todo status updated successfully' });
    } catch (err) {
      next(err);
    }
  };

  delete = async (
    req: Request<{ id: string }>,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      await this.service.delete(req.params.id);
      res.status(204).send();
    } catch (err) {
      next(err);
    }
  };
}
