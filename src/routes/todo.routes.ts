import { Router } from 'express';
import BetterSqlite3 from 'better-sqlite3';
import { TodoController } from '../controllers/todo.controller';
import { TodoService } from '../services/todo.service';
import { TodoSqliteRepository } from '../repositories/todo.sqlite.repository';
import { validate } from '../middlewares/validate.middleware';
import {
  createTodoSchema,
  updateTodoSchema,
  patchTodoStatusSchema,
  todoIdSchema,
  todoQuerySchema,
} from '../schemas/todo.schema';

export function createTodoRouter(db: BetterSqlite3.Database): Router {
  const router = Router();

  const repository = new TodoSqliteRepository(db);
  const service = new TodoService(repository);
  const controller = new TodoController(service);

  router.get('/', validate({ query: todoQuerySchema.shape.query }), controller.getAll);
  router.get('/:id', validate({ params: todoIdSchema.shape.params }), controller.getById);
  router.post('/', validate({ body: createTodoSchema.shape.body }), controller.create);
  router.put(
    '/:id',
    validate({ params: updateTodoSchema.shape.params, body: updateTodoSchema.shape.body }),
    controller.update,
  );
  router.patch(
    '/:id/status',
    validate({ params: patchTodoStatusSchema.shape.params, body: patchTodoStatusSchema.shape.body }),
    controller.patchStatus,
  );
  router.delete('/:id', validate({ params: todoIdSchema.shape.params }), controller.delete);

  return router;
}
