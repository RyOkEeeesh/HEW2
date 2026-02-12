'use server';

import 'server-only';
import {
  delivery,
  deliveryCompany,
  deliveryStatus,
  productDetails,
  products,
  sales,
  salesDetails,
  users,
} from '@/app/lib/_sql/_schema';
import { readDatabase, writeDatabase } from '@/app/lib/_sql/sqlConnect';
import { eq, desc, sql, sum, and, max, asc } from 'drizzle-orm';
import bcrypt from 'bcryptjs';

export async function getAllUsers() {
  return await readDatabase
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
export async function getPurchaseHistory(params: {
  id: number;
  min: number;
  max: number;
}) {
  const result = await readDatabase
    .select({
      imageUrl: {
        userid: products.creatorID,
        prodid: products.productID,
      },
      data: {
        salesID: sales.salesID,
        saleDate: sales.saleDate,
        status: deliveryStatus.status,
        deliveryID: delivery.deliveryID,
        deliveryCompany: deliveryCompany.companyName,
        totalAmount:
          sql<number>`${sum(sql`${salesDetails.price} * ${salesDetails.quantity}`)} + ${max(deliveryCompany.value)}`.mapWith(
            Number,
          ),
      },
    })
    .from(sales)
    .innerJoin(delivery, eq(sales.salesID, delivery.salesID))
    .innerJoin(salesDetails, eq(sales.salesID, salesDetails.salesID))
    .innerJoin(deliveryStatus, eq(delivery.status, deliveryStatus.statusID))
    .innerJoin(
      productDetails,
      eq(salesDetails.productDetailID, productDetails.productDetailID),
    )
    .innerJoin(products, eq(productDetails.productID, products.productID))
    .innerJoin(
      deliveryCompany,
      eq(delivery.companyID, deliveryCompany.companyID),
    )
    .where(and(eq(sales.userID, params.id), eq(sales.isCart, false)))
    .groupBy(
      sales.salesID,
      sales.saleDate,
      deliveryStatus.status,
      delivery.deliveryID,
      products.creatorID,
      products.productID,
      deliveryCompany.companyName,
    )
    .orderBy(desc(sales.salesID))
    .limit(params.max - params.min)
    .offset(params.min);

  return result;
}

export async function findUserByEmail(email: string) {
  const result = await readDatabase
    .select()
    .from(users)
    .where(eq(users.email, email));
  return result.length > 0 ? result[0] : null;
}

export async function findUserByNickname(nickname: string) {
  const result = await readDatabase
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
      .map(b => b.toString(36).padStart(2, '0'))
      .join('')
      .slice(0, 12); // 12文字のランダム文字列

    const timestamp = Date.now().toString(36); // 36進数で短縮(約9文字)
    const counter = attempt > 0 ? `_${attempt}` : ''; // リトライ時のカウンター

    // user${randomStr}${timestamp}${counter} の形式
    const nickname = `${randomStr}${timestamp}${counter}`.slice(0, 25);

    const existing = await findUserByNickname(nickname);
    if (!existing) {
      return nickname;
    }

    // リトライ前に少し待機
    await new Promise(resolve => setTimeout(resolve, 10));
  }

  throw new Error('ユニークなニックネームの生成に失敗しました');
}

export async function createUser(params: { password: string; email: string }) {
  const hashedPassword = await bcrypt.hash(params.password, 10);

  // ユニークなニックネームを生成
  const uniqueNickname = await generateUniqueNickname();

  try {
    await writeDatabase.insert(users).values({
      nickName: uniqueNickname,
      password: hashedPassword,
      email: params.email,
    });
    return true;
  } catch (err) {
    return err;
  }
}

export async function validateUserLogin(params: {
  email: string;
  password: string;
}) {
  const result = await readDatabase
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
export async function updateNickname(params: {
  userId: number;
  newNickname: string;
}) {
  // 新しいニックネームが既に使用されていないかチェック
  const existing = await findUserByNickname(params.newNickname);

  if (existing && existing.id !== params.userId) {
    throw new Error('このニックネームは既に使用されています');
  }

  // ニックネームを更新
  const result = await writeDatabase
    .update(users)
    .set({ nickName: params.newNickname })
    .where(eq(users.id, params.userId))
    .returning();

  return result.length > 0 ? result[0] : null;
}

type getUserIdByEmailreqOk = {
  data: number;
  error: null;
};
type getUserIdByEmailreqEr = {
  data: null | number[];
  error: string;
};
type getUserIdByEmailType = getUserIdByEmailreqOk | getUserIdByEmailreqEr;

export async function getUserIdByEmail(params: {
  email: string;
}): Promise<getUserIdByEmailType> {
  try {
    const result = await readDatabase
      .select({ id: users.id })
      .from(users)
      .where(eq(users.email, params.email));
    if (result.length > 1 || !result[0]) {
      return { data: result.map(e => e.id), error: 'Multiple IDs' };
    }
    return { data: result[0].id, error: null };
  } catch (err) {
    return { data: null, error: `${err}` };
  }
}
export async function getUserByUserId(params: { userId: number }) {
  try {
    const r = await params.userId;
    const result = await readDatabase.query.users.findFirst({
      where: (e, { eq }) => eq(e.id, r),
    });
    return { data: result, error: null };
  } catch (err) {
    return { data: null, error: err };
  }
}
export async function getUserByUserName(params: { nickName: string }) {
  try {
    const r = await params.nickName;
    const result = await readDatabase.query.users.findFirst({
      where: (e, { eq }) => eq(e.nickName, r),
    });
    return { data: result, error: null };
  } catch (err) {
    return { data: null, error: err };
  }
}
export async function getUserNameByUserId(params: { userId: number }) {
  try {
    const result = await readDatabase
      .select()
      .from(users)
      .where(eq(users.id, params.userId));
    if (result.length >= 2) {
      return { data: null, error: 'multipleUsers' };
    }
    return { data: result[0], error: null };
  } catch (err) {
    console.log(err);
    return { data: null, error: err };
  }
}
export async function getUserIntroduction(params: { id: number }) {
  const result = await readDatabase
    .select({ introduction: users.introduction })
    .from(users)
    .where(eq(users.id, params.id));
  if (result.length > 1 || !result[0]) {
    return null;
  }
  return result[0];
}
export async function getUserPrefecture(params: { id: number }) {
  const result = await readDatabase
    .select({ pref: users.prefecture })
    .from(users)
    .where(eq(users.id, params.id));
  return result;
}

export async function updateEmail(params: {
  userId: number;
  newEmail: string;
}) {
  const existing = await findUserByEmail(params.newEmail);
  if (existing && existing.id !== params.userId) {
    throw new Error('このメールアドレスは既に使用されています');
  }

  const result = await writeDatabase
    .update(users)
    .set({ email: params.newEmail })
    .where(eq(users.id, params.userId))
    .returning();

  return result.length > 0 ? result[0] : null;
}

export async function updateIntroduction(params: {
  userId: number;
  newIntroduction: string;
}) {
  const result = await writeDatabase
    .update(users)
    .set({ introduction: params.newIntroduction })
    .where(eq(users.id, params.userId))
    .returning();

  return result.length > 0 ? result[0] : null;
}
