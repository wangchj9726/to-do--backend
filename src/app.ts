import express from 'express';
import env from './config/env';
import routes from './routes';
import { notFoundHandler } from './middlewares/notFound.middleware';
import { globalErrorHandler } from './middlewares/errorHandler.middleware';

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use(env.API_PREFIX, routes);
app.use(notFoundHandler);
app.use(globalErrorHandler);

const server = app.listen(env.PORT, () => {
  console.warn(`[server] running on http://localhost:${env.PORT}`);
  console.warn(`[server] API prefix: ${env.API_PREFIX}`);
});

export { app, server };
