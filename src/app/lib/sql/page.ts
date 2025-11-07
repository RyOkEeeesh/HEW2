"use server";
import { drizzle } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";
import {
  date,
  mysqlTable,
  serial,
  varchar,
  text,
  int,
} from "drizzle-orm/mysql-core";
import { products, users } from "./sql_class";
async function getDb() {
  const connection = await mysql.createConnection({
    host: "127.0.0.1",
    port: 3307,
    user: "root",
    password: "qqq",
    database: "hew2_db",
  });
  return drizzle(connection);
}

export async function addUser(params: {
  nickName: string;
  password: string;
  email: string;
}) {
  const db = await getDb();
  await db.insert(users).values({
    nickName: params.nickName,
    password: params.password,
    email: params.email,
  });
  return { success: true };
}
export async function getUsers() {
  const db = await getDb();
  return db.select().from(users);
}
export async function getProducts() {
  const db = await getDb();
  return db.select().from(products);
}
