import { Router } from 'express';
import { TodoController } from '../controllers/todo.controller';
import { TodoService } from '../services/todo.service';
import { TodoMemoryRepository } from '../repositories/todo.memory.repository';
import { validate } from '../middlewares/validate.middleware';
import {
  createTodoSchema,
  updateTodoSchema,
  patchTodoStatusSchema,
  todoIdSchema,
  todoQuerySchema,
} from '../schemas/todo.schema';

const router = Router();

const repository = new TodoMemoryRepository();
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

export default router;
