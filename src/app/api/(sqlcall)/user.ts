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
