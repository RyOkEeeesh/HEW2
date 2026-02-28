'use server';
import 'server-only';
import { getAuth } from '@/app/actions/user/utilities/authentication';
import { signOut } from '@/auth';
import { addOrUpdateCartItem, getCart as getCartFromDb } from '@/app/actions/_sqlcall/cart';
import { getImage } from '@/app/actions/user/utilities/getImage';
import { getUserNameByUserId } from '@/app/actions/_sqlcall/user';
import {
  getDeliveryCompany,
  getLikeDelivery,
  setLikeDelivery,
} from '@/app/actions/_sqlcall/delivery';
import { ItemInfo, Material } from './types';
import { createProductDetails, findProductDetails } from '@/app/actions/_sqlcall/item';
import { getAllMaterials } from '@/app/actions/_sqlcall/material';
import { trace } from '@opentelemetry/api';

export async function getCart() {
  const tracer = trace.getTracer('next-app');
  return await tracer.startActiveSpan('getCart', async span => {
    try {
      const au = await getAuth(true);
      if (!au) return;
      const result = await getCartFromDb({ userID: au });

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
    } finally {
      span.end();
    }
  });
}
export async function getDeliveryCompanyServerAction() {
  const tracer = trace.getTracer('next-app');
  return await tracer.startActiveSpan('getDeliveryCompanyServerAction', async span => {
    try {
      const r = await getDeliveryCompany();
      if (r) return r;
    } finally {
      span.end();
    }
  });
}

export async function getLikeDeliveryServerAction() {
  const tracer = trace.getTracer('next-app');
  return await tracer.startActiveSpan('getLikeDeliveryServerAction', async span => {
    try {
      const au = await getAuth(true);
      if (!au) return;
      const r = await getLikeDelivery({ userid: au });
      if (r) return r;
      return undefined;
    } finally {
      span.end();
    }
  });
}

export async function setLikeDeliveryServerAction(params: { deliveryID: number }) {
  const tracer = trace.getTracer('next-app');
  return await tracer.startActiveSpan('setLikeDeliveryServerAction', async span => {
    try {
      const au = await getAuth(true);
      if (!au) return;

      await setLikeDelivery({ userid: au, deliveryID: params.deliveryID });
    } finally {
      span.end();
    }
  });
}
export async function addCartServerAction(params: {
  userID: number;
  productID: number;
  itemID: number;
}) {
  const tracer = trace.getTracer('next-app');
  return await tracer.startActiveSpan('addCartServerAction', async span => {
    try {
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
    } finally {
      span.end();
    }
  });
}
export async function getMaterialsField(): Promise<Material[] | undefined> {
  const tracer = trace.getTracer('next-app');
  return await tracer.startActiveSpan('getMaterialsField', async span => {
    try {
      const q = await getAllMaterials();
      if (!q) return undefined;
      return q.map(item => ({
        materialID: item.T_items.itemID,
        materialName: item.T_material.name,
        price: item.T_items.amount,
        size: {
          wid: Number(item.T_size.width),
          hed: Number(item.T_size.height),
          dep: Number(item.T_size.depth),
        },
      }));
    } finally {
      span.end();
    }
  });
}
