"use server";
import "server-only";
import {
  getItemByUserAndProductName,
  findProductDetails,
  getItemTags,
  createProductDetails,
} from "@/app/actions/_sqlcall/item";
import { getAvatar } from "@/app/actions/user/utilities/getavator";
import { getImage } from "@/app/actions/user/utilities/getImage";
import { getAuth } from "@/app/actions/user/utilities/authentication";
import { signOut } from "@/auth";
import { getAllMaterials } from "@/app/actions/_sqlcall/material";
import { addOrUpdateCartItem } from "@/app/actions/_sqlcall/cart";
import { readDatabase } from "@/app/lib/_sql/sqlConnect";
import { count, desc } from "drizzle-orm";
import { favorite } from "@/app/lib/_sql/_schema";

export type itemInfoType = {
  productID: number;
  title: string;
  explanation: string;
  tag: string[];
  amount: number;
  itemImage: string[];
  material: {
    materialID: number;
    size: {
      width: number;
      height: number;
      depth: number;
    };
    materialName: string;
    amount: number;
    stock: number;
  }[];
  user: {
    userName: string;
    userImage: string;
  };
  star: number;
};
const getFavorite = async (productID: number) => {
  const [i, all] = await Promise.all([
    readDatabase.query.favorite.findMany({
      where: (e, { eq }) => eq(e.productID, productID),
    }),
    readDatabase
      .select({ value: count() })
      .from(favorite)
      .groupBy(favorite.productID)
      .orderBy(desc(count()))
      .limit(1),
  ]);

  const calculateWeightedScore = (
    likes: number,
    maxLikes: number,
    exponent: number = 0.4,
  ): number => {
    if (maxLikes <= 0) return 0;

    const ratio = Math.min(Math.max(likes / maxLikes, 0), 1);

    const boostedRatio = Math.pow(ratio, exponent);

    return Math.round(boostedRatio * 5 * 10) / 10;
  };

  return calculateWeightedScore(i.length, all[0]?.value ?? 0);
};

export async function itemInfo(params: {
  userName: string;
  productName: string;
}): Promise<itemInfoType | null> {
  // 1. アイテム情報取得と初期バリデーション
  const items = await getItemByUserAndProductName({
    name: params.userName,
    productName: params.productName,
  });
  console.log(items.data);
  if (items.error || !items.data || items.data.length === 0) {
    console.log(items.error);
    return null;
  }
  if (items.data.length > 1) {
    console.error(`複数のアイテムが見つかりました:`, items.data);
    return null;
  }

  const item = items.data[0];
  const { T_products: product, T_users: user } = item;

  if (!product || !user) return null;

  // 2. 並列処理で複数のデータを同時取得
  const [tagResult, imageResult, userImage, material, star] = await Promise.all(
    [
      getItemTags({ productID: product.productID }),
      getImage([
        "user/",
        user.id.toString(),
        product.productID.toString(),
        "main.png",
      ]),
      getAvatar(user.avatorImage ?? undefined),
      getAllMaterials(),
      getFavorite(product.productID),
    ],
  );

  // 3. エラーチェック
  if (
    tagResult.error ||
    imageResult.error ||
    !imageResult.data ||
    !userImage ||
    !material ||
    material.error
  ) {
    return null;
  }

  // 4. レスポンス構築

  return {
    productID: product.productID,
    title: product.name,
    explanation: product.description,
    tag:
      tagResult.data
        ?.map((e) => e.T_categories?.name)
        .filter((name): name is string => name != null) ?? [],
    amount: product.amount ?? 0,
    itemImage: [imageResult.data],
    material:
      material.data?.map((m) => ({
        materialID: m.T_items.itemID,
        size: {
          width: Number(m.T_size.width),
          height: Number(m.T_size.height),
          depth: Number(m.T_size.depth),
        },
        materialName: m.T_material.name,
        amount: m.T_items.amount,
        stock: m.T_items.stock,
      })) ?? [],
    user: {
      userName: user.nickName,
      userImage,
    },
    star: star,
  };
}
export async function addCartServerAction(params: {
  userName: string;
  productName: string;
  itemID: number;
}) {
  const au = await getAuth();
  if (au.error === 2) await signOut({ redirect: true, redirectTo: "/" });
  if (au.error != null) return null;
  const prd = await getItemByUserAndProductName({
    name: params.userName,
    productName: params.productName,
  });
  if (prd.error || prd.data == null || prd.data.length != 1) return;
  const oprd = prd.data[0];
  const isProd = await findProductDetails({
    productID: oprd.T_products.productID,
    objectID: params.itemID,
  });

  if (isProd.error) return;
  let productDetailID: number;

  if (isProd.data && isProd.data.length > 0) {
    productDetailID = isProd.data[0].productDetailID;
  } else {
    const generate = await createProductDetails({
      productID: oprd.T_products.productID,
      objectID: params.itemID,
    });

    if (generate.error || !generate.data) return;
    productDetailID = generate.data.productDetailID;
  }

  await addOrUpdateCartItem({
    userID: au.data,
    productDetailID: productDetailID,
    action: { quantity: 1 },
  });
  return 200;
}
