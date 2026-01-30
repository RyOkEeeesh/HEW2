"use server";

import "server-only";
import { confirmOrder } from "@/app/actions/_sqlcall/cart";
import { getAuth } from "@/app/actions/user/utilities/authentication";
import { signOut } from "@/auth";

export async function SetCheckoutCart(params: {
  postName: string;
  postNumber: string;
  phoneNumber: string;
  address: string;
}) {
  const au = await getAuth();
  if (au.error === 2) await signOut({ redirect: true, redirectTo: "/" });
  if (au.error != null) return undefined;
  if (
    params.postNumber.length > 6 ||
    params.postName.length >= 255 ||
    params.phoneNumber.length > 11 ||
    params.address.length >= 255
  )
    return undefined;

  const t = await confirmOrder({ ...params, userID: au.data });
  console.log(t);
  return t;
}
