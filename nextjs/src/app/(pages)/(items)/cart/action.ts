'use server';
import 'server-only';
import { addOrUpdateCartItem } from '@/app/actions/_sqlcall/cart';
import { getAuth } from '@/app/actions/user/utilities/authentication';
import { updateCartItemPrice } from '@/app/actions/_sqlcall/cart';
import { addCartServerAction } from '../action';
import { trace } from '@opentelemetry/api';
export async function updateCart(params: {
  productDetailID: number;
  action: { quantity: number } | { remove: boolean };
}) {
  const tracer = trace.getTracer('next-app');
  return await tracer.startActiveSpan('updateCart', async span => {
    try {
      const au = await getAuth(true);
      if (!au) return;
      await addOrUpdateCartItem({
        userID: au,
        productDetailID: params.productDetailID,
        action: params.action,
      });
    } finally {
      span.end();
    }
  });
}

export async function updateCartPrice(params: { productDetailID: number; newTotalPrice: number }) {
  const tracer = trace.getTracer('next-app');
  return await tracer.startActiveSpan('updateCartPrice', async span => {
    try {
      const au = await getAuth(true);
      if (!au) return;
      return await updateCartItemPrice({
        userID: au,
        productDetailID: params.productDetailID,
        newTotalPrice: params.newTotalPrice,
      });
    } finally {
      span.end();
    }
  });
}

export async function changeCartMaterial(params: {
  productID: number;
  currentProductDetailID: number;
  newMaterial: number;
}) {
  const tracer = trace.getTracer('next-app');
  return await tracer.startActiveSpan('changeCartMaterial', async span => {
    try {
      const au = await getAuth(true);
      if (!au) return;

      await addOrUpdateCartItem({
        userID: au,
        productDetailID: params.currentProductDetailID,
        action: { remove: true },
      });
      await addCartServerAction({
        userID: au,
        productID: params.productID,
        itemID: params.newMaterial,
      });
    } finally {
      span.end();
    }
  });
}
