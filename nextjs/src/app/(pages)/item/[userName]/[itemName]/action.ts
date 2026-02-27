'use server';
import 'server-only';
import {
  getItemByUserAndProductName,
  findProductDetails,
  getItemTags,
  createProductDetails,
} from '@/app/actions/_sqlcall/item';
import { getAvatar } from '@/app/actions/user/utilities/getavator';
import { getImage } from '@/app/actions/user/utilities/getImage';
import { getAuth } from '@/app/actions/user/utilities/authentication';
import { signOut } from '@/auth';
import { getAllMaterials } from '@/app/actions/_sqlcall/material';
import { addOrUpdateCartItem } from '@/app/actions/_sqlcall/cart';
import { readDatabase } from '@/app/lib/_sql/sqlConnect';
import { count, desc } from 'drizzle-orm';
import { favorite } from '@/app/lib/_sql/_schema';
import { ItemInfoType } from './type';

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
}): Promise<ItemInfoType | null> {
  // 1. アイテム情報取得と初期バリデーション
  const items = await getItemByUserAndProductName({
    name: params.userName,
    productName: params.productName,
  });

  if (!items) return null;
  const { T_products: product, T_users: user } = items;

  if (!product || !user) return null;

  // 2. 並列処理で複数のデータを同時取得
  const [tagResult, imageResult, userImage, material, star] = await Promise.all([
    getItemTags({ productID: product.productID }),
    getImage(['user/', user.id.toString(), product.productID.toString(), 'main.png']),
    getAvatar(user.avatorImage ?? undefined),
    getAllMaterials(),
    getFavorite(product.productID),
  ]);

  // 3. エラーチェック
  if (
    !tagResult ||
    imageResult.error ||
    !imageResult.data ||
    !userImage ||
    !material ||
    !material
  ) {
    return null;
  }

  // 4. レスポンス構築

  return {
    productID: product.productID,
    title: product.name,
    explanation: product.description,
    tag:
      tagResult?.map(e => e.T_categories?.name).filter((name): name is string => name != null) ??
      [],
    amount: product.amount ?? 0,
    itemImage: [imageResult.data],
    material:
      material?.map(m => ({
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
  if (au.error === 2) await signOut({ redirect: true, redirectTo: '/' });
  if (au.error != null) return null;
  const oprd = await getItemByUserAndProductName({
    name: params.userName,
    productName: params.productName,
  });
  if (!oprd) return;

  const isProd = await findProductDetails({
    productID: oprd.T_products.productID,
    objectID: params.itemID,
  });

  if (isProd == null) return;
  let productDetailID: number;

  if (isProd != undefined) {
    productDetailID = isProd.productDetailID;
  } else {
    const generate = await createProductDetails({
      productID: oprd.T_products.productID,
      objectID: params.itemID,
    });
    if (!generate) return;
    productDetailID = generate.productDetailID;
  }

  await addOrUpdateCartItem({
    userID: au.data,
    productDetailID: productDetailID,
    action: { quantity: 1 },
  });
  return 200;
}
