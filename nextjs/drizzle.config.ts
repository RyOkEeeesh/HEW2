import { defineConfig } from "drizzle-kit";

export default defineConfig({
  schema: "./src/app/lib/_sql/_schema/index.ts",
  out: "./drizzle",
  dialect: "postgresql",
  dbCredentials: {
    host: process.env.DB_HOST_RW || "127.0.0.1",
    port: process.env.DB_PORT ? Number(process.env.DB_PORT) : 5433,
    user: process.env.POSTGRES_USER || "postgres",
    password: process.env.POSTGRES_PASSWORD || "qqq",
    database: process.env.POSTGRES_DB || "hew2_db",
    ssl: false,
  },
});
