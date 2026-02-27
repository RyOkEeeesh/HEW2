'use server';
import 'server-only';
import { addOrUpdateCartItem } from '@/app/actions/_sqlcall/cart';
import { getAuth } from '@/app/actions/user/utilities/authentication';
import { updateCartItemPrice } from '@/app/actions/_sqlcall/cart';
import { signOut } from '@/auth';
import { addCartServerAction } from '../action';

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
