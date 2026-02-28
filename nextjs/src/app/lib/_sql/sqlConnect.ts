// import "server-only";
import { drizzle } from 'drizzle-orm/node-postgres';
import pg from 'pg';
import { instrumentDrizzleClient } from '@kubiks/otel-drizzle';

const { Pool } = pg;
const readPool = new Pool({
  host: process.env.DB_HOST_R || '127.0.0.1',
  port: process.env.DB_PORT_R ? Number(process.env.DB_PORT_R) : 5433,
  user: process.env.POSTGRES_USER_R || 'postgres',
  password: process.env.POSTGRES_PASSWORD_R || 'qqq',
  database: process.env.POSTGRES_DB_R || 'hew2db',
  ssl: false,
  max: 10,
});
const writePool = new Pool({
  host: process.env.DB_HOST_W || '127.0.0.1',
  port: process.env.DB_PORT_W ? Number(process.env.DB_PORT_W) : 5433,
  user: process.env.POSTGRES_USER_W || 'postgres',
  password: process.env.POSTGRES_PASSWORD_W || 'qqq',
  database: process.env.POSTGRES_DB_W || 'hew2db',
  ssl: false,
  max: 10,
});

import * as schema from './_schema';

export const readDatabase = drizzle(readPool, {
  schema,
  // logger: true
});

export const writeDatabase = drizzle(writePool, {
  schema,
  // logger: true
});
console.log(
  process.env.DB_HOST_R,
  process.env.DB_PORT_R,
  process.env.POSTGRES_USER_R,
  process.env.POSTGRES_PASSWORD_R,
);
console.log(
  process.env.DB_HOST_W,
  process.env.DB_PORT_W,
  process.env.POSTGRES_USER_W,
  process.env.POSTGRES_PASSWORD_W,
);

instrumentDrizzleClient(readDatabase, { dbSystem: 'postgresql' });
instrumentDrizzleClient(writeDatabase, { dbSystem: 'postgresql' });
