import env from './config/env';
import { getDatabase, closeDatabase } from './database/database';
import { createApp } from './createApp';

function bootstrap(): void {
  const db = getDatabase();
  const app = createApp(db);

  const server = app.listen(env.PORT, () => {
    console.warn(`[server] running on http://localhost:${env.PORT}`);
    console.warn(`[server] API prefix: ${env.API_PREFIX}`);
    console.warn(`[database] SQLite connected → ${env.DB_PATH}`);
  });

  const shutdown = (): void => {
    server.close();
    closeDatabase();
    process.exit(0);
  };

  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
}

try {
  bootstrap();
} catch (err) {
  console.error('[fatal] failed to start server', err);
  process.exit(1);
}
