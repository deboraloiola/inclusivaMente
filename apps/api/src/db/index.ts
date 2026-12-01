import '../lib/load-env.js';
import postgres from 'postgres';
import { drizzle } from 'drizzle-orm/postgres-js';
import * as schema from './schema.js';

const connectionString = process.env.DATABASE_URL_POOLED || process.env.DATABASE_URL || '';

const client = postgres(connectionString, {
  max: 10,
  prepare: false
});

export const db = drizzle(client, { schema });
export type Database = typeof db;
