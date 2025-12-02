"use server";
import "server-only";
import { productDetails, sales, salesDetails } from "@/app/lib/_sql/_schema";
import { db } from "@/app/lib/_sql/sqlConnect";
import { eq, and, not } from "drizzle-orm";
<<<<<<< HEAD
export async function createSales(params: { deliveryID: number }) {}
export async function showCart(params: { userID: number }) {
  try {
    const cartItems = await db
      .select({
        detailsID: salesDetails.detailsID,
        salesID: salesDetails.salesID,
        quantity: salesDetails.quantity,
        price: salesDetails.price,
        productDetailID: salesDetails.productDetailID,
        productDetails: productDetails,
      })
      .from(sales)
      .innerJoin(salesDetails, eq(sales.salesID, salesDetails.salesID))
      .innerJoin(
        productDetails,
        eq(salesDetails.productDetailID, productDetails.productDetailID),
      )
      .where(and(eq(sales.userID, params.userID), eq(sales.deliveryID, -1)));

    return { success: true, data: cartItems };
  } catch (error) {
    console.error("カート取得エラー:", error);
    return { success: false, error: "カートの取得に失敗しました", data: [] };
  }
}

/**
 * カートにアイテムを追加または更新
 */
export async function addToCart(params: {
  userID: number;
  productDetailID: number;
  quantity: number;
}) {
  try {
    // 既存のカート（deliveryID = -1）を取得または作成
    let cartSale = await db
      .select()
      .from(sales)
      .where(and(eq(sales.userID, params.userID), eq(sales.deliveryID, -1)))
      .limit(1);

    let salesID: number;

    if (cartSale.length === 0) {
      // カートが存在しない場合は新規作成
      const newSale = await db
        .insert(sales)
        .values({
          userID: params.userID,
          saleDate: new Date().toISOString().split("T")[0], // YYYY-MM-DD形式
          deliveryID: -1, // -1 はカート状態を表す
        })
        .returning();
      salesID = newSale[0].salesID;
    } else {
      salesID = cartSale[0].salesID;
    }

    // 既に同じ商品がカートにあるか確認
    const existingItem = await db
      .select()
      .from(salesDetails)
      .where(
        and(
          eq(salesDetails.salesID, salesID),
          eq(salesDetails.productDetailID, params.productDetailID),
        ),
      )
      .limit(1);

    if (existingItem.length > 0) {
      // 既存の商品の数量を更新
      const updated = await db
        .update(salesDetails)
        .set({
          quantity: existingItem[0].quantity + params.quantity,
        })
        .where(eq(salesDetails.detailsID, existingItem[0].detailsID))
        .returning();

      return {
        success: true,
        data: updated[0],
        message: "カートを更新しました",
      };
    } else {
      // 新しい商品をカートに追加
      const getprice = await db
        .select()
        .from(productDetails)
        .where(eq(productDetails.value, params.productDetailID));
      const inserted = await db
        .insert(salesDetails)
        .values({
          salesID: salesID,
          quantity: params.quantity,
          price: getprice[0].value,
          productDetailID: params.productDetailID,
        })
        .returning();

      return {
        success: true,
        data: inserted[0],
        message: "カートに追加しました",
      };
    }
  } catch (error) {
    console.error("カート追加エラー:", error);
    return {
      success: false,
      error: "カートへの追加に失敗しました",
      data: null,
    };
  }
}

/**
 * カート内のアイテムの数量を更新
 */
export async function updateCartItem(params: {
  userID: number;
  detailsID: number;
  quantity: number;
}) {
  try {
    // ユーザーのカートに属するアイテムか確認
    const item = await db
      .select()
      .from(salesDetails)
      .innerJoin(sales, eq(salesDetails.salesID, sales.salesID))
      .where(
        and(
          eq(salesDetails.detailsID, params.detailsID),
          eq(sales.userID, params.userID),
          eq(sales.deliveryID, -1),
        ),
      )
      .limit(1);

    if (item.length === 0) {
      return {
        success: false,
        error: "アイテムが見つかりません",
        data: null,
      };
    }

    if (params.quantity <= 0) {
      // 数量が0以下の場合は削除
      return await removeFromCart({
        userID: params.userID,
        detailsID: params.detailsID,
      });
    }

    // 数量を更新
    const updated = await db
      .update(salesDetails)
      .set({ quantity: params.quantity })
      .where(eq(salesDetails.detailsID, params.detailsID))
      .returning();

    return { success: true, data: updated[0], message: "数量を更新しました" };
  } catch (error) {
    console.error("カート更新エラー:", error);
    return { success: false, error: "更新に失敗しました", data: null };
  }
}

/**
 * カートからアイテムを削除
 */
export async function removeFromCart(params: {
  userID: number;
  detailsID: number;
}) {
  try {
    // ユーザーのカートに属するアイテムか確認
    const item = await db
      .select()
      .from(salesDetails)
      .innerJoin(sales, eq(salesDetails.salesID, sales.salesID))
      .where(
        and(
          eq(salesDetails.detailsID, params.detailsID),
          eq(sales.userID, params.userID),
          eq(sales.deliveryID, -1),
        ),
      )
      .limit(1);

    if (item.length === 0) {
      return {
        success: false,
        error: "アイテムが見つかりません",
        data: null,
      };
    }

    // アイテムを削除
    await db
      .delete(salesDetails)
      .where(eq(salesDetails.detailsID, params.detailsID));

    return { success: true, message: "カートから削除しました" };
  } catch (error) {
    console.error("カート削除エラー:", error);
    return { success: false, error: "削除に失敗しました" };
  }
}

/**
 * カートを空にする
 */
export async function clearCart(params: { userID: number }) {
  try {
    // ユーザーのカートを取得
    const cartSale = await db
      .select()
      .from(sales)
      .where(and(eq(sales.userID, params.userID), eq(sales.deliveryID, -1)))
      .limit(1);

    if (cartSale.length === 0) {
      return { success: true, message: "カートは既に空です" };
    }

    // カート内の全アイテムを削除
    await db
      .delete(salesDetails)
      .where(eq(salesDetails.salesID, cartSale[0].salesID));

    // カート自体を削除
    await db.delete(sales).where(eq(sales.salesID, cartSale[0].salesID));

    return { success: true, message: "カートを空にしました" };
  } catch (error) {
    console.error("カートクリアエラー:", error);
    return { success: false, error: "カートのクリアに失敗しました" };
  }
}

/**
 * カートの注文を確定（deliveryIDを設定）
 */
export async function checkoutCart(params: {
  userID: number;
  deliveryID: number;
}) {
  try {
    // ユーザーのカートを取得
    const cartSale = await db
      .select()
      .from(sales)
      .where(and(eq(sales.userID, params.userID), eq(sales.deliveryID, -1)))
      .limit(1);

    if (cartSale.length === 0) {
      return { success: false, error: "カートが空です", data: null };
    }

    // deliveryIDを更新して注文確定
    const updated = await db
      .update(sales)
      .set({
        deliveryID: params.deliveryID,
        saleDate: new Date().toISOString().split("T")[0],
      })
      .where(eq(sales.salesID, cartSale[0].salesID))
      .returning();

    return { success: true, data: updated[0], message: "注文が確定しました" };
  } catch (error) {
    console.error("チェックアウトエラー:", error);
    return { success: false, error: "注文の確定に失敗しました", data: null };
  }
}

export async function getOderHistory(params: { id: number }) {
=======
export async function createOrder(params: { deliveryID: number }) {}

export async function getOrderHistory(params: { id: number }) {
>>>>>>> origin/development_branch
  try {
    const result = await db
      .select()
      .from(sales)
      .where(and(eq(sales.userID, params.id), not(eq(sales.deliveryID, -1))));

    return { data: result, error: null };
  } catch (err) {
    return { data: null, error: err };
  }
}
