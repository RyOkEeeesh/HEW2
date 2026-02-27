'use server';
import 'server-only';
import { addOrUpdateCartItem, getCart as getCartFromDb } from '@/app/actions/_sqlcall/cart';
import {
  getDeliveryCompany,
  getLikeDelivery,
  setLikeDelivery,
} from '@/app/actions/_sqlcall/delivery';
import { getUserNameByUserId } from '@/app/actions/_sqlcall/user';
import { getAuth } from '@/app/actions/user/utilities/authentication';
import { getImage } from '@/app/actions/user/utilities/getImage';
import { updateCartItemPrice } from '@/app/actions/_sqlcall/cart';
import { signOut } from '@/auth';
import { getAllMaterials } from '@/app/actions/_sqlcall/material';
import { createProductDetails, findProductDetails } from '@/app/actions/_sqlcall/item';
import { ItemInfo, Material } from './type';

export async function getCart() {
  const au = await getAuth();
  if (au.error === 2) await signOut({ redirect: true, redirectTo: '/' });
  if (au.error != null) return undefined;
  const result = await getCartFromDb({ userID: au.data });

  if (!result) return undefined;

  try {
    const t: ItemInfo[] = await Promise.all(
      result.map(async e => {
        const imageResult = await getImage([
          'user',
          `${e.creatorID}`,
          `${e.productID}`,
          'main.png',
        ]);
        let name = '';

        if (e.creatorID != null) {
          const userName = await getUserNameByUserId({ userId: e.creatorID });
          if (userName) {
            name = userName.nickName;
          }
        }
        return {
          id: e.productID,
          name: e.productName,
          price: e.price,
          stock: e.stock,
          amount: e.quantity,
          title: e.productName,
          text: e.materialName || '',
          image: imageResult.data || '',
          userName: name,
          itemid: 0,
          userid: e.creatorID,
          productDetailID: e.salesDetailsID,
          material: e.materialName,
          size: {
            wid: Number(e.size.wid),
            hed: Number(e.size.hed),
            dep: Number(e.size.dep),
          },
          productAmount: e.productAmount ?? 0,
          objectAmount: e.objectAmount,
        } as ItemInfo;
      }),
    );
    return t.length == 0 ? undefined : t;
  } catch (err) {
    console.log(`warn:{error:${err}}`);
    return null;
  }
}
export async function updateCart(params: {
  productDetailID: number;
  action: { quantity: number } | { remove: boolean };
}) {
  const au = await getAuth();
  if (au.error === 2) await signOut({ redirect: true, redirectTo: '/' });
  if (au.error != null) return null;
  await addOrUpdateCartItem({
    userID: au.data,
    productDetailID: params.productDetailID,
    action: params.action,
  });
}
export async function getDeliveryCompanyServerAction() {
  const r = await getDeliveryCompany();
  if (r) return r;
  return undefined;
}

export async function getLikeDeliveryServerAction() {
  const au = await getAuth();
  if (au.error === 2) await signOut({ redirect: true, redirectTo: '/' });
  if (au.error != null) return undefined;
  const r = await getLikeDelivery({ userid: au.data });
  if (r) return r;
  return undefined;
}
export async function setLikeDeliveryServerAction(params: { deliveryID: number }) {
  const au = await getAuth();
  if (au.error === 2) await signOut({ redirect: true, redirectTo: '/' });
  if (au.error != null) return undefined;

  await setLikeDelivery({ userid: au.data, deliveryID: params.deliveryID });
}

export async function updateCartPrice(params: { productDetailID: number; newTotalPrice: number }) {
  const au = await getAuth();
  if (au.error === 2) await signOut({ redirect: true, redirectTo: '/' });
  if (au.error != null) return { success: false, error: 'Auth failed' };

  return await updateCartItemPrice({
    userID: au.data,
    productDetailID: params.productDetailID,
    newTotalPrice: params.newTotalPrice,
  });
}

export async function changeCartMaterial(params: {
  productID: number;
  currentProductDetailID: number;
  newMaterial: number;
}) {
  const au = await getAuth();
  if (au.error === 2) await signOut({ redirect: true, redirectTo: '/' });
  if (au.error != null) return { success: false, error: 'Auth failed' };

  await addOrUpdateCartItem({
    userID: au.data,
    productDetailID: params.currentProductDetailID,
    action: { remove: true },
  });
  await addCartServerAction({
    userID: au.data,
    productID: params.productID,
    itemID: params.newMaterial,
  });
}

export async function getMaterialsField(): Promise<Material[] | undefined> {
  const q = await getAllMaterials();
  if (!q) return undefined;
  return q.map(item => ({
    itemID: item.T_items.itemID,
    materialName: item.T_material.name,
    price: item.T_items.amount,
    size: {
      wid: Number(item.T_size.width),
      hed: Number(item.T_size.height),
      dep: Number(item.T_size.depth),
    },
  }));
}
export async function addCartServerAction(params: {
  userID: number;
  productID: number;
  itemID: number;
}) {
  const isProd = await findProductDetails({
    productID: params.productID,
    objectID: params.itemID,
  });

  if (isProd == null) return;
  let productDetailID: number;

  if (isProd != undefined) {
    productDetailID = isProd.productDetailID;
  } else {
    const generate = await createProductDetails({
      productID: params.productID,
      objectID: params.itemID,
    });

    if (!generate) return;
    productDetailID = generate.productDetailID;
  }

  await addOrUpdateCartItem({
    userID: params.userID,
    productDetailID: productDetailID,
    action: { quantity: 1 },
  });
}
