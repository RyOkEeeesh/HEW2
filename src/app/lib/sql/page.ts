"use server";
import { drizzle } from "drizzle-orm/mysql2";
import { eq } from "drizzle-orm";
import mysql from "mysql2/promise";
import {
  date,
  mysqlTable,
  serial,
  varchar,
  text,
  int,
} from "drizzle-orm/mysql-core";
import { products, sales, users } from "./sql_class";

// コネクションプールを作成（シングルトン）
const pool = mysql.createPool({
  host: "127.0.0.1",
  port: 3307,
  user: "root",
  password: "qqq",
  database: "hew2_db",
  waitForConnections: true,
  connectionLimit: 10, // 最大接続数
  queueLimit: 0,
});

const db = drizzle(pool);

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
  return await db
    .select({
      id: users.id,
      name: users.name,
      nickName: users.nickName,
      email: users.email,
      birthday: users.birthday,
      phone: users.phone,
      introduction: users.introduction,
      prefecture: users.prefecture,
    })
    .from(users);
}
export async function getBuyHistory() {
  return await db.select().from(sales);
}

export async function addUser(params: {
  nickName: string;
  password: string;
  email: string;
}) {
  await db.insert(users).values({
    nickName: params.nickName,
    password: params.password,
    email: params.email,
  });
  return { success: true };
}
export async function getItems(params: { id: number }) {
  try {
    console.log("Fetching product with ID:", params.id);
    const result = await db
      .select()
      .from(products)
      .where(eq(products.productID, params.id));
    console.log("Query result:", result);
    return result;
  } catch (error) {
    console.error("Error fetching items:", error);
    throw error;
  }
}
