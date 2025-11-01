"use server";
import "server-only";
import { drizzle } from "drizzle-orm/node-postgres";
import { eq } from "drizzle-orm";
import pg from "pg";
import { products, sales, users } from "./schema";
import { FunctionParameter } from "three/examples/jsm/transpiler/AST.js";
import bcrypt from "bcryptjs";

const { Pool } = pg;

// コネクションプールを作成（シングルトン）
const pool = new Pool({
  host: "127.0.0.1",
  port: 5433,
  user: "postgres",
  password: "qqq",
  database: "hew2_db",
  max: 10, // 最大接続数
  ssl: false, // SSL無効化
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

export async function addUser(params: { password: string; email: string }) {
  const hashedPassword = await bcrypt.hash(params.password, 10);

  const t = await db.insert(users).values({
    nickName: params.email,
    password: hashedPassword,
    email: params.email,
  });
  console.log(t);
  return {};
}

// シード値を使った疑似乱数生成器
function seededRandom(seed: number) {
  let state = seed;
  return function () {
    state = (state * 1103515245 + 12345) & 0x7fffffff;
    return state / 0x7fffffff;
  };
}

// シード値付きFisher-Yatesシャッフル
function seededShuffle<T>(array: T[], seed: number): T[] {
  const shuffled = [...array];
  const random = seededRandom(seed);

  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }

  return shuffled;
}

export async function getItems(params?: {
  seed?: number;
  offset?: number;
  limit: number;
}) {
  try {
    const result = await db.select().from(products);

    // シード値を使ってシャッフル（デフォルトは日付ベース）
    const seed = params?.seed ?? new Date().setHours(0, 0, 0, 0);
    const shuffled = seededShuffle(result, seed);

    const offset = params?.offset ?? 0;
    const limit = params?.limit ?? shuffled.length;
    const paginatedResult = shuffled.slice(offset, offset + limit);

    console.log("Query result:", paginatedResult);
    return { data: paginatedResult, seed: seed };
  } catch (error) {
    console.error("Error fetching items:", error);
    throw error;
  }
}

export async function getUserItems(params: { id: number }) {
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

export async function getuserLogInEmail(params: {
  email: string;
  password: string;
}) {
  const result = await db
    .select()
    .from(users)
    .where(eq(users.email, params.email));

  if (result.length === 0) {
    return false;
  }

  const isPasswordValid = await bcrypt.compare(
    params.password,
    result[0].password,
  );
  return isPasswordValid;
}
