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
} from "@/app/lib/_sql/_schema";
import { readDatabase, writeDatabase } from "@/app/lib/_sql/sqlConnect";
import { eq, and, sql } from "drizzle-orm";

export async function getCart(params: { userID: number }) {
  try {
    const cartItems = await readDatabase
      .select({
        quantity: salesDetails.quantity,
        salesDetailsID: productDetails.productDetailID,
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
    const cartSale = await readDatabase.query.sales.findFirst({
      where: (s, { and, eq }) =>
        and(eq(s.userID, params.userID), eq(s.isCart, true)),
    });

    let salesID: number;

    if (!cartSale) {
      //ユーザーのリレーションにカートがない場合
      const newSale = await writeDatabase
        .insert(sales)
        .values({
          userID: params.userID,
          saleDate: new Date().toISOString().split("T")[0],
          isCart: true,
        })
        .returning();
      salesID = newSale[0].salesID;
    } else salesID = cartSale.salesID;

    // 既に同じ商品がカートにあるか確認

    const existingItem = await readDatabase.query.salesDetails.findFirst({
      where: (sd, { and, eq }) =>
        and(
          eq(sd.salesID, salesID),
          eq(sd.productDetailID, params.productDetailID),
        ),
    });
    const del = async () => {
      console.log("_sqlCall_cart.ts");
      const remove = await writeDatabase
        .delete(salesDetails)
        .where(eq(salesDetails.productDetailID, params.productDetailID));
      return {
        success: true,
        data: remove,
        message: "正常に削除されました",
      };
    };
    if (existingItem) {
      if ("remove" in params.action && params.action.remove == true)
        return await del();
      if ("quantity" in params.action && params.action.quantity != 0) {
        // 既存の商品の数量を更新
        if (existingItem.quantity + params.action.quantity <= 0)
          return await del();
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
          message: "カートを更新しました",
        };
      }
    } else if (!("remove" in params.action)) {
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
          error: "カートの取得に失敗しました",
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
export async function confirmOrder(params: {
  userID: number;
  postName: string;
  postNumber: string;
  phoneNumber: string;
  address: string;
}) {
  try {
    // ユーザーのカートを取得

    // ユーザーの配送設定を取得

    const [cartSale, userDeliv] = await Promise.all([
      readDatabase.query.sales.findFirst({
        columns: { salesID: true },
        where: (sa, { and, eq }) =>
          and(eq(sa.userID, params.userID), eq(sa.isCart, true)),
      }),
      readDatabase.query.users.findFirst({
        columns: {
          likeDelivery: true,
        },
        where: (us, { eq }) => eq(us.id, params.userID),
      }),
    ]);

    if (!cartSale)
      return { success: false, error: "カートが空です", data: null };

    // salesとdeliveryを同時に更新・挿入
    const [, newDelivery] = await Promise.all([
      writeDatabase
        .update(sales)
        .set({
          saleDate: new Date().toISOString().split("T")[0],
          isCart: false,
        })
        .where(eq(sales.salesID, cartSale.salesID))
        .returning(),
      writeDatabase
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
