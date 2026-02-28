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
  users,
} from '@/app/lib/_sql/_schema';
import { readDatabase } from '@/app/lib/_sql/sqlConnect';
import { eq, and, desc, sql } from 'drizzle-orm';
import { getImage } from '@/app/actions/user/utilities/getImage';
import { trace } from '@opentelemetry/api';

export interface DeliveryDetailItem {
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
  userName: string;
}

export interface DeliveryDetail {
  salesID: number;
  saleDate: string;
  deliveryStatus: string;
  deliveryID: string;
  address: string;
  name: string;
  postNumber: string;
  phoneNumber: string;
  trackingNumber: string | null;
  deliveryDate: string | null;
  totalAmount: number;
  items: DeliveryDetailItem[];
  userName: string;
}

export async function getDeliveryDetail(params: { deliveryID: string; userID: number }): Promise<{
  success: boolean;
  data: DeliveryDetail | null;
  error?: string;
}> {
  const tracer = trace.getTracer('next-app');
  return await tracer.startActiveSpan('getDeliveryDetail', async span => {
    try {
      try {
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
            address: delivery.address,
            name: delivery.name,
            postNumber: delivery.postNumber,
            phoneNumber: delivery.phoneNumber,
            trackingNumber: delivery.trackingNumber,
            deliveryDate: delivery.deliveryDate,
            userName: users.nickName,
          })
          .from(delivery)
          .innerJoin(sales, eq(delivery.salesID, sales.salesID))
          .innerJoin(salesDetails, eq(sales.salesID, salesDetails.salesID))
          .innerJoin(
            productDetails,
            eq(salesDetails.productDetailID, productDetails.productDetailID),
          )
          .innerJoin(products, eq(products.productID, productDetails.productID))
          .innerJoin(users, eq(users.id, products.creatorID))
          .innerJoin(object, eq(productDetails.object, object.itemID))
          .innerJoin(material, eq(object.materialID, material.materialID))
          .innerJoin(size, eq(object.sizeID, size.sizeID))
          .innerJoin(deliveryStatus, eq(delivery.status, deliveryStatus.statusID))
          .where(and(eq(delivery.deliveryID, params.deliveryID), eq(sales.userID, params.userID)));

        if (orders.length === 0) {
          return { success: false, data: null, error: '詳細が見つかりません' };
        }

        // Since we are filtering by unique deliveryID, we can assume all rows belong to the same delivery.
        // However, multiple rows exist because of multiple salesDetails (products).
        // We construct the head info from the first row and items from all rows.

        const firstRow = orders[0];
        const detail: DeliveryDetail = {
          salesID: firstRow.salesID,
          saleDate: firstRow.saleDate || '',
          deliveryStatus: firstRow.deliveryStatus,
          deliveryID: firstRow.deliveryID,
          address: firstRow.address,
          name: firstRow.name,
          postNumber: firstRow.postNumber,
          phoneNumber: firstRow.phoneNumber,
          trackingNumber: firstRow.trackingNumber,
          deliveryDate: firstRow.deliveryDate,
          totalAmount: 0,
          userName: firstRow.userName,
          items: [],
        };

        let totalAmount = 0;
        const items: DeliveryDetailItem[] = [];

        for (const row of orders) {
          totalAmount += (row.totalPrice || 0) * (row.quantity || 1);
          const imageResult = await getImage([
            'user',
            `${row.creatorID}`,
            `${row.productID}`,
            'main.png',
          ]);

          items.push({
            productName: row.productName,
            productID: row.productID,
            creatorID: row.creatorID,
            totalPrice: row.totalPrice,
            quantity: row.quantity,
            materialName: row.materialName,
            width: row.width,
            height: row.height,
            depth: row.depth,
            image: imageResult.data || '',
            userName: row.userName,
          });
        }

        detail.totalAmount = totalAmount;
        detail.items = items;

        return { success: true, data: detail };
      } catch (error) {
        console.error('配送詳細取得エラー:', error);
        return { success: false, error: '詳細の取得に失敗しました', data: null };
      }
    } finally {
      span.end();
    }
  });
}
