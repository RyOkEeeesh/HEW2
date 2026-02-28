'use server';
import 'server-only';
import { categories, productDetails, products, tags, users } from '@/app/lib/_sql/_schema';
import { readDatabase, writeDatabase } from '@/app/lib/_sql/sqlConnect';
import { and, eq, like, inArray } from 'drizzle-orm';
import { trace } from '@opentelemetry/api';

export async function getItemsByUserId(params: {
  id: number;
  isShare?: { isShare: boolean; userid: number } | null;
}) {
  const tracer = trace.getTracer('next-app');
  return await tracer.startActiveSpan('getItemsByUserId', async span => {
    try {
      try {
        const result = await readDatabase
          .select()
          .from(products)
          .where(
            and(
              eq(products.creatorID, params.id),
              params.isShare === null
                ? undefined
                : params.isShare
                  ? and(
                      eq(products.isShare, params.isShare.isShare),
                      eq(products.creatorID, params.isShare.userid),
                    )
                  : eq(products.isShare, false),
            ),
          );
        return result.length == 0 ? undefined : result;
      } catch (err) {
        console.log(err);
        return null;
      }
    } finally {
      span.end();
    }
  });
}
export async function getItemByUserAndProductName(params: {
  name: string;
  productName: string;
  isShare?: { isShare: boolean; userid: number };
}) {
  const tracer = trace.getTracer('next-app');
  return await tracer.startActiveSpan('getItemByUserAndProductName', async span => {
    try {
      try {
        const result = await readDatabase
          .select()
          .from(products)
          .leftJoin(users, eq(users.id, products.creatorID))
          .where(
            and(
              eq(users.nickName, params.name),
              eq(products.name, params.productName),
              params.isShare
                ? and(
                    eq(products.isShare, params.isShare.isShare),
                    eq(products.creatorID, params.isShare.userid),
                  )
                : eq(products.isShare, true),
            ),
          );
        if (result.length > 1) throw new Error('multiple');
        return result.length == 0 ? undefined : result[0];
      } catch (err) {
        console.log(err);
        return null;
      }
    } finally {
      span.end();
    }
  });
}

// export async function getProductDetailsById(params: { id: number }) {
//   try {
//     const result = await readDatabase
//       .select()
//       .from(productDetails)
//       .where(eq(productDetails.productDetailID, params.id));
//     return { data: result, error: null };
//   } catch (err) {
//     return { data: null, error: err };
//   }
// }
// export async function getUserByProductDetailId(params: { id: number }) {
//   try {
//     const result = await readDatabase
//       .select({ user: users })
//       .from(productDetails)
//       .leftJoin(products, eq(productDetails.productID, products.productID))
//       .leftJoin(users, eq(products.creatorID, users.id))
//       .where(eq(productDetails.productDetailID, params.id));
//     return { data: result, error: null };
//   } catch (err) {
//     return { data: null, error: err };
//   }
// }
export async function getItemTags(params: { productID: number }) {
  const tracer = trace.getTracer('next-app');
  return await tracer.startActiveSpan('getItemTags', async span => {
    try {
      try {
        const result = await readDatabase
          .select()
          .from(tags)
          .leftJoin(categories, eq(tags.categorieID, categories.categoriesID))
          .where(eq(tags.productID, params.productID));
        return result.length == 0 ? undefined : result;
      } catch (err) {
        console.error('Error fetching tags:', err);
        return null;
      }
    } finally {
      span.end();
    }
  });
}
export async function getProductByDetailId(params: { id: number }) {
  const tracer = trace.getTracer('next-app');
  return await tracer.startActiveSpan('getProductByDetailId', async span => {
    try {
      try {
        const result = await readDatabase
          .select()
          .from(productDetails)
          .where(eq(productDetails.productDetailID, params.id));
        return result.length == 0 ? undefined : result;
      } catch (err) {
        console.log(err);
        return null;
      }
    } finally {
      span.end();
    }
  });
}
export async function findProductDetails(params: { productID: number; objectID: number }) {
  const tracer = trace.getTracer('next-app');
  return await tracer.startActiveSpan('findProductDetails', async span => {
    try {
      try {
        const result = readDatabase.query.productDetails.findFirst({
          where: (e, { and, eq }) =>
            and(eq(e.productID, params.productID), eq(e.object, params.objectID)),
        });
        return result;
      } catch (err) {
        console.log(err);
        return null;
      }
    } finally {
      span.end();
    }
  });
}
export async function createProductDetails(params: { productID: number; objectID: number }) {
  const tracer = trace.getTracer('next-app');
  return await tracer.startActiveSpan('createProductDetails', async span => {
    try {
      try {
        const result = await writeDatabase
          .insert(productDetails)
          .values({ object: params.objectID, productID: params.productID })
          .returning();
        if (result.length > 1) throw new Error('multiple');
        return result[0];
      } catch (err) {
        console.log(err);
        return null;
      }
    } finally {
      span.end();
    }
  });
}

export async function getProductDetailsWithItems(params: { productID: number }) {
  const tracer = trace.getTracer('next-app');
  return await tracer.startActiveSpan('getProductDetailsWithItems', async span => {
    try {
      try {
        const result = await readDatabase
          .select()
          .from(productDetails)
          .where(eq(productDetails.productID, params.productID));
        return result.length == 0 ? undefined : result;
      } catch (err) {
        console.error('Error fetching product details with items:', err);
        return null;
      }
    } finally {
      span.end();
    }
  });
}
export async function getItem({
  offset = 0,
  limit = 100,
  search = undefined,
  StrictUser = false,
  StrictTag = false,
  isShare = { isShare: true, userID: undefined },
}: {
  offset?: number;
  limit?: number;
  search?: string;
  StrictUser?: boolean;
  StrictTag?: boolean;
  isShare?: { isShare: boolean; userID: number | undefined };
}) {
  const tracer = trace.getTracer('next-app');
  return await tracer.startActiveSpan('getItem', async span => {
    try {
      try {
        const conditions = [];

        if (search) {
          const terms = search.split(/\s+/).filter(t => t.trim() !== '');
          for (const term of terms) {
            if (term.startsWith('@')) {
              const userQuery = term.slice(1);
              conditions.push(
                inArray(
                  products.creatorID,
                  readDatabase
                    .select({ id: users.id })
                    .from(users)
                    .where(
                      StrictUser
                        ? eq(users.nickName, userQuery)
                        : like(users.nickName, `%${userQuery}%`),
                    ),
                ),
              );
            } else if (term.startsWith('#')) {
              const tagQuery = term.slice(1);
              conditions.push(
                inArray(
                  products.productID,
                  readDatabase
                    .select({ id: tags.productID })
                    .from(tags)
                    .leftJoin(categories, eq(tags.categorieID, categories.categoriesID))
                    .where(
                      and(
                        StrictTag
                          ? eq(categories.name, tagQuery)
                          : like(categories.name, `%${tagQuery}%`),
                        isShare.isShare && isShare.userID
                          ? and(
                              eq(products.isShare, isShare.isShare),
                              eq(products.creatorID, isShare.userID),
                            )
                          : eq(products.isShare, true),
                      ),
                    ),
                ),
              );
            } else {
              conditions.push(
                and(
                  like(products.name, `%${term}%`),
                  isShare.isShare && isShare.userID
                    ? and(
                        eq(products.isShare, isShare.isShare),
                        eq(products.creatorID, isShare.userID),
                      )
                    : eq(products.isShare, true),
                ),
              );
            }
          }
        }

        let query = readDatabase
          .select()
          .from(products)
          .$dynamic()
          .where(
            isShare.isShare && isShare.userID
              ? and(eq(products.isShare, isShare.isShare), eq(products.creatorID, isShare.userID))
              : eq(products.isShare, true),
          );

        if (conditions.length > 0) query = query.where(and(...conditions));

        const result = await query.offset(offset).limit(limit);
        return result.length == 0 ? undefined : result;
      } catch (err) {
        console.log(err);
        return null;
      }
    } finally {
      span.end();
    }
  });
}
