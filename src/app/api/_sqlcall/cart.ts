"use server";
import "server-only";
import {
  delivery,
  material,
  object,
  productDetails,
  products,
  sales,
  salesDetails,
  size,
  users,
} from "@/app/lib/_sql/_schema";
import { db } from "@/app/lib/_sql/sqlConnect";
import { eq, and, not, sql } from "drizzle-orm";

export async function getCart(params: { userID: number }) {
  try {
    const cartItems = await db
      .select({
        quantity: salesDetails.quantity,
        salesDetailsID: productDetails.productDetailID,
        price: salesDetails.price,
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

    return { success: true, data: cartItems };
  } catch (error) {
    console.error("カート取得エラー:", error);
    return { success: false, error: "カートの取得に失敗しました", data: [] };
  }
}

/**
 * カートにアイテムを追加または更新
 */

export async function addOrUpdateCartItem(params: {
  userID: number;
  productDetailID: number;

  action: { quantity: number } | { remove: boolean };
}) {
  try {
    //カートが存在してるかの確認
    let cartSale = await db
      .select()
      .from(sales)
      .where(and(eq(sales.userID, params.userID), eq(sales.isCart, true)))
      .limit(1);

    let salesID: number;

    if (cartSale.length === 0) {
      //ユーザーのリレーションにカートがない場合
      const newSale = await db
        .insert(sales)
        .values({
          userID: params.userID,
          isCart: true,
        })
        .returning();
      salesID = newSale[0].salesID;
    } else salesID = cartSale[0].salesID;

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
    const del = async () => {
      console.log("_sqlCall_cart.ts");
      const remove = await db
        .delete(salesDetails)
        .where(eq(salesDetails.productDetailID, params.productDetailID));
      return {
        success: true,
        data: remove,
        message: "正常に削除されました",
      };
    };
    if (existingItem.length > 0) {
      if ("remove" in params.action && params.action.remove == true)
        return await del();
      if ("quantity" in params.action && params.action.quantity != 0) {
        // 既存の商品の数量を更新
        if (existingItem[0].quantity + params.action.quantity <= 0)
          return await del();
        const updated = await db
          .update(salesDetails)
          .set({
            quantity: existingItem[0].quantity + params.action.quantity,
          })
          .where(eq(salesDetails.detailsID, existingItem[0].detailsID))
          .returning();
        return {
          success: true,
          data: updated[0],
          message: "カートを更新しました",
        };
      }
    } else if (!("remove" in params.action)) {
      // 新しい商品をカートに追加
      const getprice = await db
        .select({ amount: sql<number>`${products.amount} + ${object.amount}` })
        .from(productDetails)
        .leftJoin(products, eq(productDetails.productID, products.productID))
        .leftJoin(object, eq(productDetails.object, object.itemID))
        .where(eq(productDetails.productDetailID, params.productDetailID));
      const inserted = await db
        .insert(salesDetails)
        .values({
          salesID: salesID,
          quantity: params.action.quantity,
          price: getprice[0].amount,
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
    console.error("addOrUpdateCartItem関数カート追加エラー:", error);
    return {
      success: false,
      error: "カートへの追加に失敗しました",
      data: null,
    };
  }
}

/**
 * カートの注文を確定（deliveryIDを設定）
 */
export async function confirmOrder(params: { userID: number }) {
  try {
    // ユーザーのカートを取得
    const cartSale = await db
      .select({ salesID: sales.salesID })
      .from(sales)
      .where(and(eq(sales.userID, params.userID), eq(sales.isCart, true)))
      .limit(1);

    if (cartSale.length === 0) {
      return { success: false, error: "カートが空です", data: null };
    }

    const salesID = cartSale[0].salesID;

    // ユーザーの配送設定を取得
    const userDeliv = await db
      .select({ like: users.likeDelivery })
      .from(users)
      .where(eq(users.id, params.userID))
      .limit(1);

    // salesとdeliveryを同時に更新・挿入
    const [updatedSale, newDelivery] = await Promise.all([
      db
        .update(sales)
        .set({
          saleDate: new Date().toISOString().split("T")[0],
          isCart: false,
        })
        .where(eq(sales.salesID, salesID))
        .returning(),
      db
        .insert(delivery)
        .values({
          salesID: salesID,
          companyID: userDeliv[0]?.like ?? 1,
          status: 1,
          address: "",
        })
        .returning(),
    ]);

    return {
      success: true,
      data: newDelivery[0].deliveryID,
      message: "注文が確定しました",
    };
  } catch (error) {
    console.error("チェックアウトエラー:", error);
    return { success: false, error: "注文の確定に失敗しました", data: null };
  }
}
