'use server';
import 'server-only';
import { getItemsByUserId } from '@/app/actions/_sqlcall/item';
import { getAuth } from '@/app/actions/user/utilities/authentication';
import { getImage } from '@/app/actions/user/utilities/getImage';

import { readDatabase, writeDatabase } from '@/app/lib/_sql/sqlConnect';
import { categories, products, tags } from '@/app/lib/_sql/_schema';
import { eq } from 'drizzle-orm';
import { redirect } from 'next/navigation';
import { like } from 'drizzle-orm';
import { trace } from '@opentelemetry/api';

export async function getMyItems(): Promise<{ image: string; id: string }[] | undefined> {
  const tracer = trace.getTracer('next-app');
  return await tracer.startActiveSpan('getMyItems', async span => {
    try {
      const au = await getAuth(true);
      if (!au) return;

      const get = await getItemsByUserId({
        id: au,
        isShare: { isShare: false, userid: au },
      });
      const getd = await getItemsByUserId({
        id: au,
        isShare: { isShare: true, userid: au },
      });
      const getAll = [get, getd];
      if (!getAll || getAll.length == 0) return undefined;

      const re = await Promise.all(
        getAll.flatMap(
          arr =>
            arr?.map(async e => {
              const igResult = await getImage([
                'user',
                `${e.creatorID}`,
                `${e.productID}`,
                'main.png',
              ]);
              let image: string = 'null';
              if (igResult && igResult.error == null && igResult.data) image = igResult.data;
              return {
                image: image,
                id: e.publicID || '',
              };
            }) || [],
        ),
      );

      return re;
    } finally {
      span.end();
    }
  });
}
export async function openStore(params: {
  name: string;
  description: string;
  price: number;
  tagsString: string[];
  publicID: string;
}) {
  const tracer = trace.getTracer('next-app');
  return await tracer.startActiveSpan('openStore', async span => {
    try {
      const au = await getAuth(true);
      if (!au) return;
      const getProduct = await readDatabase.query.products.findFirst({
        where: (e, { eq }) => eq(e.publicID, params.publicID),
      });
      if (!getProduct) return { errMessage: '商品が見つかりません' };
      if (getProduct.creatorID !== au) return { errMessage: '権限がありません' };

      let redirectPath = '';
      try {
        await writeDatabase
          .update(products)
          .set({
            name: params.name,
            description: params.description,
            amount: params.price,
            isShare: true,
          })
          .where(eq(products.publicID, params.publicID));
        // タグの処理
        // 既存のタグを削除
        await writeDatabase.delete(tags).where(eq(tags.productID, getProduct.productID));
        // 新しいタグを追加
        for (const tag of params.tagsString) {
          const getCategory = await readDatabase.query.categories.findFirst({
            where: (e, { eq }) => eq(e.name, tag),
          });
          let categoryID = getCategory?.categoriesID;
          if (!categoryID) {
            const insertCategory = await writeDatabase
              .insert(categories)
              .values({ name: tag })
              .returning();
            categoryID = insertCategory[0].categoriesID;
          }
          await writeDatabase.insert(tags).values({
            productID: getProduct.productID,
            categorieID: categoryID,
          });
        }
        const userName = await readDatabase.query.users.findFirst({
          where: (e, { eq }) => eq(e.id, getProduct.creatorID),
        });
        // Set redirect path (encode to avoid invalid header characters)
        if (userName && getProduct) {
          const encodedNick = encodeURIComponent(userName.nickName || '');
          const encodedName = encodeURIComponent(params.name || '');
          redirectPath = `/item/${encodedNick}/${encodedName}`;
        }
      } catch (e) {
        console.log(e);
        return { errMessage: 'エラーが発生しました' };
      }

      // Perform redirect outside of try-catch
      if (redirectPath) {
        redirect(redirectPath);
      }
      return { errMessage: '' };
    } finally {
      span.end();
    }
  });
}

export async function getImageByPublicId(params: { id: string }) {
  const tracer = trace.getTracer('next-app');
  return await tracer.startActiveSpan('getImageByPublicId', async span => {
    try {
      try {
        const e = await readDatabase.query.products.findFirst({
          columns: {
            creatorID: true,
            productID: true,
          },
          where: (e, { eq }) => eq(e.publicID, params.id),
        });
        if (!e) return;
        return await getImage(['user', `${e.creatorID}`, `${e.productID}`, 'main.png']).then(
          e => e.data,
        );
      } catch (e) {
        console.log(e);
        return;
      }
    } finally {
      span.end();
    }
  });
}
export async function searchTagsAction(query: string) {
  const tracer = trace.getTracer('next-app');
  return await tracer.startActiveSpan('searchTagsAction', async span => {
    try {
      if (!query || query.length < 1) return [];

      try {
        const results = await readDatabase
          .select({ name: categories.name })
          .from(categories)
          .where(like(categories.name, `%${query}%`))
          .limit(10);

        return results.map(r => r.name);
      } catch (error) {
        console.error('Error searching tags:', error);
        return [];
      }
    } finally {
      span.end();
    }
  });
}
