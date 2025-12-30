// import "server-only";
import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";

const { Pool } = pg;
const pool = new Pool({
  host: "127.0.0.1",
  port: 5433,
  user: "postgres",
  password: "qqq",
  database: "hew2_db",
  max: 10, // 最大接続数
  ssl: false, // SSL無効化
});

import * as schema from "./_schema";

export const readDatabase = drizzle(pool, {
  schema,
  // logger: true
});


export const writeDatabase = drizzle(pool, {
  schema,
  // logger: true
});
