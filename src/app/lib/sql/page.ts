"use server";
import { drizzle } from "drizzle-orm/mysql2";
import { eq } from "drizzle-orm";
import mysql from "mysql2/promise";
import { products, sales, users } from "./schema";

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
