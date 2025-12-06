"use server";
import {
  addOrUpdateCartItem,
  confirmOrder,
  getCart as getCartFromDb,
} from "@/app/api/_sqlcall/cart";
import {
  getDeliveryCompany,
  getLikeDelivery,
  setLikeDelivery,
} from "@/app/api/_sqlcall/delivery";
import { getUserNameByUserId } from "@/app/api/_sqlcall/user";
import { getAuth } from "@/app/api/user/utilities/authentication";
import { getImage } from "@/app/api/user/utilities/getImage";
import { ItemView } from "@/app/types/item";
import { signOut } from "@/auth";
import "server-only";
export interface ItemInfo extends ItemView {
  amount: number;
  userid: number;
  productDetailID: number;
  size: {
    wid: number;
    hed: number;
    dep: number;
  };
}

export async function getCart() {
  const au = await getAuth();
  if (au.error === 2) await signOut({ redirect: true, redirectTo: "/" });
  if (au.error != null) return undefined;
  const result = await getCartFromDb({ userID: au.data });

  if (result.error) {
    console.error(result.error);
    return undefined;
  }
  if (result.success == false) return undefined;

  const t: ItemInfo[] = await Promise.all(
    result.data.map(async (e) => {
      const imageResult = await getImage([
        "public",
        "user",
        `${e.creatorID}`,
        `${e.productID}`,
        "main.png",
      ]);
      let name = "";

      if (e.creatorID != null) {
        const userName = await getUserNameByUserId({ userId: e.creatorID });
        if (userName.data != null && userName.error == null) {
          name = userName.data.nickName;
        }
      }
      return {
        id: e.productName,
        name: e.productName,
        price: e.price,
        stock: e.stock,
        amount: e.quantity,
        title: e.productName,
        text: e.materialName || "",
        image: imageResult.data || "",
        userName: name,
        itemid: 0,
        userid: e.creatorID,
        productDetailID: e.salesDetailsID,
        size: {
          wid: Number(e.size.wid),
          hed: Number(e.size.hed),
          dep: Number(e.size.dep),
        },
      } as ItemInfo;
    }),
  );
  return t;
}
export async function updateCart(params: {
  productDetailID: number;
  action: { quantity: number } | { remove: boolean };
}) {
  const au = await getAuth();
  if (au.error === 2) await signOut({ redirect: true, redirectTo: "/" });
  if (au.error != null) return null;
  await addOrUpdateCartItem({
    userID: au.data,
    productDetailID: params.productDetailID,
    action: params.action,
  });
}
export async function getDeliveryCompanyServerAction() {
  const r = await getDeliveryCompany();
  if (r.data) return r.data;
  return undefined;
}

export async function getLikeDeliveryServerAction() {
  const au = await getAuth();
  if (au.error === 2) await signOut({ redirect: true, redirectTo: "/" });
  if (au.error != null) return undefined;
  const r = await getLikeDelivery({ userid: au.data });
  if (r.data) return r.data;
  return undefined;
}
export async function setLikeDeliveryServerAction(params: {
  deliveryID: number;
}) {
  const au = await getAuth();
  if (au.error === 2) await signOut({ redirect: true, redirectTo: "/" });
  if (au.error != null) return undefined;

  const r = setLikeDelivery({ userid: au.data, deliveryID: params.deliveryID });
}
