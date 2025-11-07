"use server";
import { addToCart, checkoutCart, showCart } from "@/app/api/_sqlcall/cart";
import { getAuth } from "@/app/api/user/utilities/authentication";
import { getImage } from "@/app/api/user/utilities/getImage";
import { ItemView } from "@/app/types/item";
import { signOut } from "@/auth";
import "server-only";
import { _uuidv7 } from "zod/v4/core";
export interface ItemInfo extends ItemView {
  amount: number;
}
// const result: {
//     success: boolean;
//     data: {
//         quantity: number;
//         price: number;
//         creatorID: number | null;
//         productName: string;
//         materialName: string | null;
//         size: {
//             wid: string | null;
//             hed: string | null;
//             dep: string | null;
//         };
//         stock: number;
//     }[];
//     error?: undefined;
// } | {
//     success: boolean;
//     error: string;
//     data: never[];
// }

export async function getCart() {
  const au = await getAuth();
  if (au.error === 2) await signOut({ redirect: true, redirectTo: "/" });
  if (au.error != null) return undefined;

  const result = await showCart({ userID: au.data });
  if (result.error) {
    console.error(result.error);
    return undefined;
  }
  if (result.success == false) return undefined;
  const t: ItemInfo[] = await Promise.all(
    result.data.map(async (e) => {
      const imageResult = await getImage(["public", "万博.png"]);
      return {
        id: e.productName,
        name: e.productName,
        price: e.price,
        stock: e.stock,
        amount: e.quantity,
        title: e.productName,
        text: e.materialName || "",
        image: imageResult.data || "",
        userid: e.creatorID || 0,
        itemid: 0,
      } as ItemInfo;
    }),
  );
  return t;
}
export async function updateCart(params: {
  productDetailID: number;
  action: { quantity: number } | { remove: boolean };
}) {
  //{ userID: number; productDetailID: number; action: { quantity: number; } | { remove: boolean; }; }
  const au = await getAuth();
  if (au.error === 2) await signOut({ redirect: true, redirectTo: "/" });
  if (au.error != null) return null;
  const result = await addToCart({
    userID: au.data,
    productDetailID: params.productDetailID,
    action: params.action,
  });
}
export async function SetCheckoutCart() {
  const au = await getAuth();
  if (au.error === 2) await signOut({ redirect: true, redirectTo: "/" });
  if (au.error != null) return undefined;

  const timestamp = Date.now();
  const random = Math.floor(Math.random() * 9000) + 1000;
  const deliveryID = timestamp * 10000 + random;

  return await checkoutCart({ userID: au.data, deliveryID: deliveryID });
}
