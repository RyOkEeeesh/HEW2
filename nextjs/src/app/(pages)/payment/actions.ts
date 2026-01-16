"use server";

import "server-only";
import { confirmOrder } from "@/app/actions/_sqlcall/cart";
import { getAuth } from "@/app/actions/user/utilities/authentication";
import { signOut } from "@/auth";

export async function SetCheckoutCart() {
  const au = await getAuth();
  if (au.error === 2) await signOut({ redirect: true, redirectTo: "/" });
  if (au.error != null) return undefined;

  const t = await confirmOrder({ userID: au.data });
  console.log(t);
  return t;
}
