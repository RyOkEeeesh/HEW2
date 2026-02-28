'use server';
import 'server-only';
import { getItemByUserAndProductName, getItemTags } from '@/app/actions/_sqlcall/item';
import { getAvatar } from '@/app/actions/user/utilities/getavator';
import { getImage } from '@/app/actions/user/utilities/getImage';
import { getAuth } from '@/app/actions/user/utilities/authentication';
import { readDatabase } from '@/app/lib/_sql/sqlConnect';
import { count, desc } from 'drizzle-orm';
import { favorite } from '@/app/lib/_sql/_schema';
import { ItemInfoType } from './type';
import { addCartServerAction, getMaterialsField } from '../../../action';
import { trace } from '@opentelemetry/api';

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
  const tracer = trace.getTracer('next-app');
  return await tracer.startActiveSpan('itemInfo', async span => {
    try {
      const items = await getItemByUserAndProductName({
        name: params.userName,
        productName: params.productName,
      });

      if (!items) return null;
      const { T_products: product, T_users: user } = items;

      if (!product || !user) return null;

      // 2. 並列処理で複数のデータを同時取得
      const [tagResult, imageResult, userImage, material, star] = (await Promise.all([
        getItemTags({ productID: product.productID }),
        getImage(['user/', user.id.toString(), product.productID.toString(), 'main.png']),
        getAvatar(user.avatorImage ?? undefined),
        getMaterialsField(),
        getFavorite(product.productID),
      ])) as [
        Awaited<ReturnType<typeof getItemTags>>,
        Awaited<ReturnType<typeof getImage>>,
        Awaited<ReturnType<typeof getAvatar>>,
        Awaited<ReturnType<typeof getMaterialsField>>,
        Awaited<ReturnType<typeof getFavorite>>,
      ];
      // 3. エラーチェック
      if (tagResult === null || !imageResult || !userImage || !material) return null;

      // 4. レスポンス構築
      return {
        productID: product.productID,
        title: product.name,
        explanation: product.description,
        tag:
          tagResult
            ?.map(e => e.T_categories?.name)
            .filter((name): name is string => name != null) ?? [],
        amount: product.amount ?? 0,
        itemImage: [imageResult],
        material: material,
        user: {
          userName: user.nickName,
          userImage,
        },
        star: star,
      };
    } finally {
      span.end();
    }
  });
}
export async function addCartLoginServerAction(params: { productID: number; itemID: number }) {
  const tracer = trace.getTracer('next-app');
  return await tracer.startActiveSpan('addCartLoginServerAction', async span => {
    try {
      const au = await getAuth(true);
      if (!au) return;
      addCartServerAction({ userID: au, productID: params.productID, itemID: params.itemID });
    } finally {
      span.end();
    }
  });
}
