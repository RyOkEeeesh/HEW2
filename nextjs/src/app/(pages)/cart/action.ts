'use server';
import {
  addOrUpdateCartItem,
  getCart as getCartFromDb,
  changeCartItemVariant,
} from '@/app/actions/_sqlcall/cart';
import {
  getDeliveryCompany,
  getLikeDelivery,
  setLikeDelivery,
} from '@/app/actions/_sqlcall/delivery';
import { getUserNameByUserId } from '@/app/actions/_sqlcall/user';
import { getAuth } from '@/app/actions/user/utilities/authentication';
import { getImage } from '@/app/actions/user/utilities/getImage';
import { ItemView } from '@/app/types/item';
import {
  updateCartItemPrice,
} from '@/app/actions/_sqlcall/cart';

import { signOut } from '@/auth';
import 'server-only';
import { getAllMaterials } from '@/app/actions/_sqlcall/material';
import {
  createProductDetails,
  findProductDetails,
  getItemByUserAndProductName,
} from '@/app/actions/_sqlcall/item';
import { ItemInfo } from "@/app/types/item";

export async function getCart() {
  const au = await getAuth();
  if (au.error === 2) await signOut({ redirect: true, redirectTo: '/' });
  if (au.error != null) return undefined;
  const result = await getCartFromDb({ userID: au.data });

  if (result.error) {
    console.error(result.error);
    return undefined;
  }
  if (result.success == false) return undefined;

  const t: ItemInfo[] = await Promise.all(
    result.data.map(async e => {
      const imageResult = await getImage([
        'user',
        `${e.creatorID}`,
        `${e.productID}`,
        'main.png',
      ]);
      let name = '';

      if (e.creatorID != null) {
        const userName = await getUserNameByUserId({ userId: e.creatorID });
        if (userName.data != null && userName.error == null) {
          name = userName.data.nickName;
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
  return t;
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
  if (r.data) return r.data;
  return undefined;
}

export async function getLikeDeliveryServerAction() {
  const au = await getAuth();
  if (au.error === 2) await signOut({ redirect: true, redirectTo: '/' });
  if (au.error != null) return undefined;
  const r = await getLikeDelivery({ userid: au.data });
  if (r.data) return r.data;
  return undefined;
}
export async function setLikeDeliveryServerAction(params: {
  deliveryID: number;
}) {
  const au = await getAuth();
  if (au.error === 2) await signOut({ redirect: true, redirectTo: '/' });
  if (au.error != null) return undefined;

  await setLikeDelivery({ userid: au.data, deliveryID: params.deliveryID });
}

export async function updateCartPrice(params: {
  productDetailID: number;
  newTotalPrice: number;
}) {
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

  // First, find the new productDetailID based on the selected material (itemID)
  const isProd = await findProductDetails({
    productID: params.productID,
    objectID: params.newMaterial,
  });

  if (isProd.error) return { success: false, error: 'Material not found' };
  let newProductDetailID: number;

  if (isProd.data && isProd.data.length > 0) {
    newProductDetailID = isProd.data[0].productDetailID;
  } else {
    const generate = await createProductDetails({
      productID: params.productID,
      objectID: params.newMaterial,
    });

    if (generate.error || !generate.data) return { success: false, error: 'Failed to create material variant' };
    newProductDetailID = generate.data.productDetailID;
  }

  // Use changeCartItemVariant instead of remove/add to preserve order sorting (detailsID)
  return await changeCartItemVariant({
    userID: au.data,
    currentProductDetailID: params.currentProductDetailID,
    newProductDetailID: newProductDetailID,
  });
}


export async function getMaterialsField() {
  return await getAllMaterials();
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

  if (isProd.error) return;
  let productDetailID: number;

  if (isProd.data && isProd.data.length > 0) {
    productDetailID = isProd.data[0].productDetailID;
  } else {
    const generate = await createProductDetails({
      productID: params.productID,
      objectID: params.itemID,
    });

    if (generate.error || !generate.data) return;
    productDetailID = generate.data.productDetailID;
  }

  await addOrUpdateCartItem({
    userID: params.userID,
    productDetailID: productDetailID,
    action: { quantity: 1 },
  });
}
