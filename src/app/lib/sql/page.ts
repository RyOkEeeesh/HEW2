'use server'
import { drizzle } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";
import { date, mysqlTable, serial, varchar, text, int } from "drizzle-orm/mysql-core";
const users = mysqlTable("T_users", {
  id: serial("C_user_id").notNull().primaryKey(),
  name: varchar("C_full_name", { length: 255 }),
  nickName: varchar("C_nickname", { length: 255 }).notNull(),
  email: varchar("C_email", { length: 255 }).notNull(),
  password: varchar("C_password", { length: 255 }).notNull(),
  birthday: date("C_birth_date"),
  phone: varchar("C_phone_number", { length: 20 }),
  introduction: text("C_introduction"),
  prefecture: int("C_prefecture_id")
});
async function getDb() {
  const connection = await mysql.createConnection({
    host: "127.0.0.1",
    port: 3307,
    user: "root",
    password: "qqq",
    database: "hew2_db"
  });
  return drizzle(connection);
}

export async function getUsers() {
  const db = await getDb();
  return await db.select().from(users);
}

export async function addUser(params: { nickName: string, password: string, email: string }) {
  const db = await getDb();
  await db.insert(users).values({ nickName: params.nickName, password: params.password, email: params.email });
  return { success: true };
}