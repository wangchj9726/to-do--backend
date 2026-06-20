import dotenv from 'dotenv';

dotenv.config();

const env = {
  NODE_ENV: process.env.NODE_ENV ?? 'development',
  PORT: parseInt(process.env.PORT ?? '3000', 10),
  API_PREFIX: process.env.API_PREFIX ?? '/api/v1',
  DB_PATH: process.env.DB_PATH ?? './database.sqlite',
} as const;

export default env;
