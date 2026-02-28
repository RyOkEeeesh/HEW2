'use server';
import 'server-only';
import {
  delivery,
  deliveryStatus,
  material,
  object,
  productDetails,
  products,
  sales,
  salesDetails,
  size,
} from '@/app/lib/_sql/_schema';
import { readDatabase } from '@/app/lib/_sql/sqlConnect';
import { eq, and, desc, sql } from 'drizzle-orm';
import { getImage } from '@/app/actions/user/utilities/getImage';
import { trace } from '@opentelemetry/api';

export interface OrderHistoryItem {
  productName: string;
  productID: number;
  creatorID: number;
  totalPrice: number;
  quantity: number;
  materialName: string;
  width: string;
  height: string;
  depth: string;
  image: string;
}

export interface OrderHistory {
  saleDate: string;
  deliveryStatus: string;
  deliveryID: string;
  totalAmount: number;
  items: OrderHistoryItem[];
}

export async function getOrderHistory(params: { userID: number }) {
  const tracer = trace.getTracer('next-app');
  return await tracer.startActiveSpan('getOrderHistory', async span => {
    try {
      try {
        // ユーザーの購入履歴（isCart = false）を取得
        const orders = await readDatabase
          .select({
            salesID: sales.salesID,
            saleDate: sales.saleDate,
            totalPrice: sql`${salesDetails.price} + ${object.amount}`.mapWith(Number),
            quantity: salesDetails.quantity,
            productName: products.name,
            productID: products.productID,
            creatorID: products.creatorID,
            materialName: material.name,
            width: size.width,
            height: size.height,
            depth: size.depth,
            deliveryStatus: deliveryStatus.status,
            deliveryID: delivery.deliveryID,
          })
          .from(sales)
          .innerJoin(salesDetails, eq(sales.salesID, salesDetails.salesID))
          .innerJoin(
            productDetails,
            eq(salesDetails.productDetailID, productDetails.productDetailID),
          )
          .innerJoin(products, eq(products.productID, productDetails.productID))
          .innerJoin(object, eq(productDetails.object, object.itemID))
          .innerJoin(material, eq(object.materialID, material.materialID))
          .innerJoin(size, eq(object.sizeID, size.sizeID))
          .innerJoin(delivery, eq(sales.salesID, delivery.salesID))
          .innerJoin(deliveryStatus, eq(delivery.status, deliveryStatus.statusID))
          .where(and(eq(sales.userID, params.userID), eq(sales.isCart, false)))
          .orderBy(desc(sales.salesID));

        const groupedOrdersMap = orders.reduce((acc, item) => {
          const { salesID, saleDate, deliveryStatus, deliveryID, ...productInfo } = item;

          if (!acc.has(salesID)) {
            acc.set(salesID, {
              saleDate,
              deliveryStatus,
              deliveryID,
              totalAmount: 0,
              items: [],
            });
          }

          const group = acc.get(salesID)!;
          group.items.push({
            ...productInfo,
            creatorID: item.creatorID,
            image: '',
          });

          group.totalAmount += (item.totalPrice || 0) * (item.quantity || 1);
          return acc;
        }, new Map<number, OrderHistory>());

        const groupedOrders = await Promise.all(
          Array.from(groupedOrdersMap.values()).map(async order => {
            // Resolve images for each item in the order
            order.items = await Promise.all(
              order.items.map(async item => {
                const imageResult = await getImage([
                  'user',
                  `${item.creatorID}`,
                  `${item.productID}`,
                  'main.png',
                ]);
                return { ...item, image: imageResult.data || '' };
              }),
            );
            return order;
          }),
        );
        console.log(groupedOrdersMap);
        return groupedOrders.length == 0 ? undefined : groupedOrders;
      } catch (error) {
        console.error('購入履歴取得エラー:', error);
        return null;
      }
    } finally {
      span.end();
    }
  });
}
