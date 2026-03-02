'use server';
import 'server-only';
import {
  delivery,
  material,
  object,
  productDetails,
  products,
  sales,
  salesDetails,
  size,
} from '@/database/schema';
import { readDatabase, writeDatabase } from '@/database/sqlConnect';
import { eq, and, sql } from 'drizzle-orm';
import { trace } from '@opentelemetry/api';

export async function getCart(params: { userID: number }) {
  const tracer = trace.getTracer('next-app');
  return await tracer.startActiveSpan('getCart', async span => {
    try {
      try {
        const cartItems = await readDatabase
          .select({
            quantity: salesDetails.quantity,
            salesDetailsID: productDetails.productDetailID,
            salesDetailsIDKey: salesDetails.detailsID, // Added primarily key for updates
            price: sql`${salesDetails.price} + ${object.amount}`,
            creatorID: products.creatorID,
            productName: products.name,
            productID: products.productID,
            materialName: material.name,
            size: {
              wid: size.width,
              hed: size.height,
              dep: size.depth,
            },
            stock: object.stock,
            productAmount: products.amount, // Base product price
            objectAmount: object.amount, // Base object price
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
          .where(and(eq(sales.userID, params.userID), eq(sales.isCart, true)));
        return cartItems.length == 0 ? undefined : cartItems;
      } catch (error) {
        console.error('カート取得エラー:', error);
        return null;
      }
    } finally {
      span.end();
    }
  });
}

/**
 * カートにアイテムを追加または更新
 */

export async function addOrUpdateCartItem(params: {
  userID: number;
  productDetailID: number;
  action: { quantity: number } | { remove: boolean };
}) {
  const tracer = trace.getTracer('next-app');
  return await tracer.startActiveSpan('addOrUpdateCartItem', async span => {
    try {
      try {
        //カートが存在してるかの確認
        const cartSale = await readDatabase.query.sales.findFirst({
          where: (s, { and, eq }) => and(eq(s.userID, params.userID), eq(s.isCart, true)),
        });

        let salesID: number;

        if (!cartSale) {
          //ユーザーのリレーションにカートがない場合
          const newSale = await writeDatabase
            .insert(sales)
            .values({
              userID: params.userID,
              saleDate: new Date().toISOString().split('T')[0],
              isCart: true,
            })
            .returning();
          salesID = newSale[0].salesID;
        } else salesID = cartSale.salesID;

        // 既に同じ商品がカートにあるか確認

        const existingItem = await readDatabase.query.salesDetails.findFirst({
          where: (sd, { and, eq }) =>
            and(eq(sd.salesID, salesID), eq(sd.productDetailID, params.productDetailID)),
        });
        const del = async () => {
          console.log('_sqlCall_cart.ts');
          const remove = await writeDatabase
            .delete(salesDetails)
            .where(eq(salesDetails.productDetailID, params.productDetailID));
          return {
            success: true,
            data: remove,
            message: '正常に削除されました',
          };
        };
        if (existingItem) {
          if ('remove' in params.action && params.action.remove == true) return await del();
          if ('quantity' in params.action && params.action.quantity != 0) {
            // 既存の商品の数量を更新
            if (existingItem.quantity + params.action.quantity <= 0) return await del();
            const updated = await writeDatabase
              .update(salesDetails)
              .set({
                quantity: existingItem.quantity + params.action.quantity,
              })
              .where(eq(salesDetails.detailsID, existingItem.detailsID))
              .returning();

            return {
              success: true,
              data: updated[0],
              message: 'カートを更新しました',
            };
          }
        } else if (!('remove' in params.action)) {
          // 新しい商品をカートに追加
          const getprice = await readDatabase.query.productDetails.findFirst({
            with: {
              product: { columns: { amount: true } },
              object: { columns: { amount: true } },
            },
            where: (prd, { eq }) => eq(prd.productDetailID, params.productDetailID),
          });
          if (!getprice) {
            return {
              success: false,
              error: 'カートの取得に失敗しました',
              data: [],
            };
          }

          const inserted = await writeDatabase
            .insert(salesDetails)
            .values({
              salesID: salesID,
              quantity: params.action.quantity,
              price: getprice.product?.amount ?? 0 + getprice.object?.amount,
              productDetailID: params.productDetailID,
            })
            .returning();
          return {
            success: true,
            data: inserted[0],
            message: 'カートに追加しました',
          };
        }
      } catch (error) {
        console.error('addOrUpdateCartItem関数カート追加エラー:', error);
        return {
          success: false,
          error: 'カートへの追加に失敗しました',
          data: null,
        };
      }
    } finally {
      span.end();
    }
  });
}

/**
 * カートの注文を確定（deliveryIDを設定）
 */
export async function confirmOrder(params: {
  userID: number;
  postName: string;
  postNumber: string;
  phoneNumber: string;
  address: string;
}) {
  const tracer = trace.getTracer('next-app');
  return await tracer.startActiveSpan('confirmOrder', async span => {
    try {
      try {
        // ユーザーのカートを取得

        // ユーザーの配送設定を取得

        const [cartSale, userDeliv] = await Promise.all([
          readDatabase.query.sales.findFirst({
            columns: { salesID: true },
            where: (sa, { and, eq }) => and(eq(sa.userID, params.userID), eq(sa.isCart, true)),
          }),
          readDatabase.query.users.findFirst({
            columns: {
              likeDelivery: true,
            },
            where: (us, { eq }) => eq(us.id, params.userID),
          }),
        ]);

        if (!cartSale) return { success: false, error: 'カートが空です', data: null };

        // salesとdeliveryを同時に更新・挿入 (トランザクションを使用)
        const newDelivery = await writeDatabase.transaction(async (tx) => {
          await tx
            .update(sales)
            .set({
              saleDate: new Date().toISOString().split('T')[0],
              isCart: false,
            })
            .where(eq(sales.salesID, cartSale.salesID));

          const deliveryResult = await tx
            .insert(delivery)
            .values({
              name: params.postName,
              postNumber: params.postNumber,
              phoneNumber: params.phoneNumber,
              salesID: cartSale.salesID,
              companyID: userDeliv?.likeDelivery ?? 1,
              status: 1,
              address: params.address,
            })
            .returning();

          return deliveryResult;
        });

        return {
          success: true,
          data: newDelivery[0].deliveryID,
          message: '注文が確定しました',
        };
      } catch (error) {
        console.error('チェックアウトエラー:', error);
        return { success: false, error: '注文の確定に失敗しました', data: null };
      }
    } finally {
      span.end();
    }
  });
}

/**
 * カート内の商品の価格を更新（クリエイター支援用）
 * quantityは変更せず、priceのみ更新する
 * logic: newTotal = newPrice(salesDetails) + object.amount
 * so newPrice(salesDetails) = newTotal - object.amount
 */
export async function updateCartItemPrice(params: {
  userID: number;
  productDetailID: number;
  newTotalPrice: number;
}) {
  const tracer = trace.getTracer('next-app');
  return await tracer.startActiveSpan('updateCartItemPrice', async span => {
    try {
      try {
        // まず対象のカート内アイテムと、そのObject価格を取得
        const cartItem = await readDatabase
          .select({
            detailsID: salesDetails.detailsID,
            objectAmount: object.amount,
          })
          .from(sales)
          .innerJoin(salesDetails, eq(sales.salesID, salesDetails.salesID))
          .innerJoin(
            productDetails,
            eq(salesDetails.productDetailID, productDetails.productDetailID),
          )
          .innerJoin(object, eq(productDetails.object, object.itemID))
          .where(
            and(
              eq(sales.userID, params.userID),
              eq(sales.isCart, true),
              eq(salesDetails.productDetailID, params.productDetailID),
            ),
          )
          .limit(1);

        if (!cartItem || cartItem.length === 0) {
          return { success: false, error: 'カート内に商品が見つかりません' };
        }

        const targetItem = cartItem[0];
        const newSalesDetailPrice = params.newTotalPrice - targetItem.objectAmount;

        if (newSalesDetailPrice < 0) {
          return { success: false, error: '価格が不正です' };
        }

        await writeDatabase
          .update(salesDetails)
          .set({ price: newSalesDetailPrice })
          .where(eq(salesDetails.detailsID, targetItem.detailsID));

        return { success: true, message: '価格を更新しました' };
      } catch (error) {
        console.error('価格更新エラー:', error);
        return { success: false, error: '価格の更新に失敗しました' };
      }
    } finally {
      span.end();
    }
  });
}

/**
 * カート内の商品のバリエーション（素材など）を変更
 */
export async function changeCartItemVariant(params: {
  userID: number;
  currentProductDetailID: number;
  newProductDetailID: number;
}) {
  const tracer = trace.getTracer('next-app');
  return await tracer.startActiveSpan('changeCartItemVariant', async span => {
    try {
      try {
        // カートの確認
        const cartSale = await readDatabase.query.sales.findFirst({
          where: (s, { and, eq }) => and(eq(s.userID, params.userID), eq(s.isCart, true)),
        });

        if (!cartSale) {
          return { success: false, error: 'カートが見つかりません' };
        }

        // 更新対象のアイテムを特定
        const targetItem = await readDatabase.query.salesDetails.findFirst({
          where: (sd, { and, eq }) =>
            and(
              eq(sd.salesID, cartSale.salesID),
              eq(sd.productDetailID, params.currentProductDetailID),
            ),
        });

        if (!targetItem) {
          return { success: false, error: '変更対象の商品が見つかりません' };
        }

        // 重複チェック（変更後のアイテムが既にカートにあるか）
        const existingNewItem = await readDatabase.query.salesDetails.findFirst({
          where: (sd, { and, eq }) =>
            and(
              eq(sd.salesID, cartSale.salesID),
              eq(sd.productDetailID, params.newProductDetailID),
            ),
        });

        if (existingNewItem) {
          // 既にある場合は、既存の方に数量を統合し、古い方を削除するか、あるいは単に古い方を削除して新しい方をupdateするか。
          // 今回はシンプルに、古い行の productDetailID を書き換えるが、重複するとユニーク制約などがなければ行が増える。
          // ここでは「重複したら統合」するロジックにする。
          // quantityを合算
          await writeDatabase
            .update(salesDetails)
            .set({
              quantity: existingNewItem.quantity + targetItem.quantity,
              // priceは既存の方の設定を維持（支援額などは既存アイテム側に依存）
            })
            .where(eq(salesDetails.detailsID, existingNewItem.detailsID));

          // 古い方を削除
          await writeDatabase
            .delete(salesDetails)
            .where(eq(salesDetails.detailsID, targetItem.detailsID));
        } else {
          // 重複しない場合は productDetailID を更新
          await writeDatabase
            .update(salesDetails)
            .set({
              productDetailID: params.newProductDetailID,
            })
            .where(eq(salesDetails.detailsID, targetItem.detailsID));
        }

        return { success: true, message: '素材を変更しました' };
      } catch (error) {
        console.error('バリエーション変更エラー:', error);
        return { success: false, error: '素材の変更に失敗しました' };
      }
    } finally {
      span.end();
    }
  });
}
