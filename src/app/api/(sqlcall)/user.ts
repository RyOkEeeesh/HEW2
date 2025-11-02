"use server";
import "server-only";
import { products, sales, users } from "@/app/lib/sql/schema";
import { db } from "@/app/lib/sql/sqlConnect";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";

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

export async function getUserByEmail(email: string) {
  const result = await db.select().from(users).where(eq(users.email, email));
  return result.length > 0 ? result[0] : null;
}

export async function getUserByNickname(nickname: string) {
  const result = await db
    .select()
    .from(users)
    .where(eq(users.nickName, nickname));
  return result.length > 0 ? result[0] : null;
}

/**
 * 絶対に被らないユニークなニックネームを生成する関数
 * タイムスタンプ + ランダム文字列 + カウンターを組み合わせて生成
 * データベースで重複チェックを行い、万が一重複した場合は再生成
 */
async function generateUniqueNickname(): Promise<string> {
  const maxRetries = 10;

  for (let attempt = 0; attempt < maxRetries; attempt++) {
    // より長いランダム文字列を生成してユニーク性を確保
    const array = new Uint8Array(8); // 4から8に増やす
    crypto.getRandomValues(array);
    const randomStr = Array.from(array)
      .map((b) => b.toString(36).padStart(2, "0"))
      .join("")
      .slice(0, 12); // 12文字のランダム文字列

    const timestamp = Date.now().toString(36); // 36進数で短縮(約9文字)
    const counter = attempt > 0 ? `_${attempt}` : ""; // リトライ時のカウンター

    // user${randomStr}${timestamp}${counter} の形式
    const nickname = `${randomStr}${timestamp}${counter}`.slice(0, 25);

    const existing = await getUserByNickname(nickname);
    if (!existing) {
      return nickname;
    }

    // リトライ前に少し待機
    await new Promise((resolve) => setTimeout(resolve, 10));
  }

  throw new Error("ユニークなニックネームの生成に失敗しました");
}

export async function addUser(params: { password: string; email: string }) {
  const hashedPassword = await bcrypt.hash(params.password, 10);

  // ユニークなニックネームを生成
  const uniqueNickname = await generateUniqueNickname();

  try {
    const t = await db.insert(users).values({
      nickName: uniqueNickname,
      password: hashedPassword,
      email: params.email,
    });
    return true;
  } catch (err) {
    return false;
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

/**
 * ニックネームを更新する関数
 * 新しいニックネームが既に使用されていないかチェックし、更新する
 */
export async function updateUserNickname(params: {
  userId: number;
  newNickname: string;
}) {
  // 新しいニックネームが既に使用されていないかチェック
  const existing = await getUserByNickname(params.newNickname);

  if (existing && existing.id !== params.userId) {
    throw new Error("このニックネームは既に使用されています");
  }

  // ニックネームを更新
  const result = await db
    .update(users)
    .set({ nickName: params.newNickname })
    .where(eq(users.id, params.userId))
    .returning();

  return result.length > 0 ? result[0] : null;
}
export async function getUserEmailToUserID(params: { email: string }) {
  try {
    const result = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.email, params.email));
    console.log("AAA", result);
    if (result.length > 1 || !result[0]) {
      return null;
    }

    return result[0];
  } catch (err) {
    return null;
  }
}
export async function getIntroduction(params: { id: number }) {
  const result = await db
    .select({ introduction: users.introduction })
    .from(users)
    .where(eq(users.id, params.id));
  if (result.length > 1 || !result[0]) {
    return null;
  }
  return result[0];
}
