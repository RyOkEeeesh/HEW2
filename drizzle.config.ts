import { defineConfig } from "drizzle-kit";

export default defineConfig({
  schema: "./src/app/lib/_sql/_schema/index.ts",
  out: "./drizzle",
  dialect: "postgresql",
  dbCredentials: {
    host: "127.0.0.1",
    port: 5433,
    user: "postgres",
    password: "qqq",
    database: "hew2_db",
    ssl: false,
  },
});
