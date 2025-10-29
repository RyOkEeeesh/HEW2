import { defineConfig } from "drizzle-kit";

export default defineConfig({
  schema: "./src/app/lib/sql/sql_class.ts",
  out: "./drizzle",
  dialect: "mysql",
  dbCredentials: {
    host: "127.0.0.1",
    port: 3307,
    user: "root",
    password: "qqq",
    database: "hew2_db",
  },
});
