import express, { Express } from 'express';
import BetterSqlite3 from 'better-sqlite3';
import env from './config/env';
import { createRouter } from './routes';
import { notFoundHandler } from './middlewares/notFound.middleware';
import { globalErrorHandler } from './middlewares/errorHandler.middleware';

export function createApp(db: BetterSqlite3.Database): Express {
  const app = express();

  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  app.get('/health', (_req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  app.use(env.API_PREFIX, createRouter(db));
  app.use(notFoundHandler);
  app.use(globalErrorHandler);

  return app;
}
