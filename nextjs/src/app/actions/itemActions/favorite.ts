'use server';

import 'server-only';

import { readDatabase, writeDatabase } from '@/app/lib/_sql/sqlConnect';
import { favorite } from '@/app/lib/_sql/_schema/favorites';
import { products } from '@/app/lib/_sql/_schema/products';
import { users } from '@/app/lib/_sql/_schema/users';
import { and, eq, desc } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { getImage } from '../user/utilities/getImage';
import { getAuth } from '../user/utilities/authentication';
import { trace } from '@opentelemetry/api';

export async function toggleFavorite(userId: number, productId: number) {
  const tracer = trace.getTracer('next-app');
  return await tracer.startActiveSpan('toggleFavorite', async span => {
    try {
      console.log('toggleFavorite called', { userId, productId });
      try {
        const existing = await readDatabase.query.favorite.findFirst({
          where: (fv, { eq, and }) => and(eq(fv.userID, userId), eq(favorite.productID, productId)),
        });

        if (existing) {
          await writeDatabase
            .delete(favorite)
            .where(and(eq(favorite.userID, userId), eq(favorite.productID, productId)));
          revalidatePath('/like');
          return { liked: false, error: null };
        } else {
          await writeDatabase.insert(favorite).values({
            userID: userId,
            productID: productId,
          });
          revalidatePath('/like');
          return { liked: true, error: null };
        }
      } catch (err) {
        console.error('Error toggling favorite:', err);
        return { liked: false, error: err };
      }
    } finally {
      span.end();
    }
  });
}

export async function isFavorite(userId: number, productId: number) {
  const tracer = trace.getTracer('next-app');
  return await tracer.startActiveSpan('isFavorite', async span => {
    try {
      try {
        const result = await readDatabase.query.favorite.findFirst({
          where: (fv, { eq, and }) => and(eq(fv.userID, userId), eq(favorite.productID, productId)),
        });
        return { liked: result ? true : false, error: null };
      } catch (err) {
        console.error('Error checking favorite:', err);
        return { liked: false, error: err };
      }
    } finally {
      span.end();
    }
  });
}

export async function getFavorites() {
  const tracer = trace.getTracer('next-app');
  return await tracer.startActiveSpan('getFavorites', async span => {
    try {
      const au = await getAuth(true);
      if (!au) return { data: [], error: 'err' };

      try {
        const result = await readDatabase
          .select({
            favoriteID: favorite.favoriteID,
            product: products,
            creator: users,
          })
          .from(favorite)
          .innerJoin(products, eq(favorite.productID, products.productID))
          .innerJoin(users, eq(products.creatorID, users.id))
          .where(eq(favorite.userID, au))
          .orderBy(desc(favorite.favoriteID));

        // Filter out null products and map to ItemView-like structure
        // console.log(result);
        const items = await Promise.all(
          result
            .filter(r => r.product !== null && r.creator !== null)
            .map(async r => {
              const igResult = await getImage([
                'user',
                `${r.product!.creatorID}`,
                `${r.product!.productID}`,
                'main.png',
              ]);
              let image: string = 'null';
              if (igResult && igResult.error == null && igResult.data) image = igResult.data;

              return {
                ...r.product!,
                creatorName: r.creator!.nickName,
                image: image,
              };
            }),
        );

        return { data: items, error: null };
      } catch (err) {
        console.error('Error fetching favorites:', err);
        return { data: [], error: err };
      }
    } finally {
      span.end();
    }
  });
}
