import { Router } from 'express';
import BetterSqlite3 from 'better-sqlite3';
import { createTodoRouter } from './todo.routes';

export function createRouter(db: BetterSqlite3.Database): Router {
  const router = Router();
  router.use('/todos', createTodoRouter(db));
  return router;
}
