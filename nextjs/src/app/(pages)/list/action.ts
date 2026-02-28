'use server';
import { getItemsByUserId } from '@/app/actions/_sqlcall/item';
import { getAuth } from '@/app/actions/user/utilities/authentication';
import { getImage } from '@/app/actions/user/utilities/getImage';
import 'server-only';
import { readDatabase, writeDatabase } from '@/app/lib/_sql/sqlConnect';
import { products, productDetails, salesDetails, tags } from '@/app/lib/_sql/_schema';
import { eq, and } from 'drizzle-orm';
import { deleteFolder } from '@/app/lib/files/contants';
import { revalidatePath } from 'next/cache';
import { trace } from '@opentelemetry/api';

export async function getMyItems(): Promise<
  { image: string; id: string; isShare: boolean; name: string }[] | undefined
> {
  const tracer = trace.getTracer('next-app');
  return await tracer.startActiveSpan('getMyItems', async span => {
    try {
      const au = await getAuth();
      if (!au) return;

      const get = await getItemsByUserId({
        id: au,
        isShare: null,
      });
      const getAll = [get];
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
                isShare: e.isShare,
                name: e.name,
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

export async function toggleStatus(publicId: string) {
  const tracer = trace.getTracer('next-app');
  return await tracer.startActiveSpan('toggleStatus', async span => {
    try {
      const au = await getAuth();
      if (!au) return;

      try {
        const product = await readDatabase
          .select()
          .from(products)
          .where(and(eq(products.publicID, publicId), eq(products.creatorID, au)))
          .limit(1);

        if (!product || product.length === 0) return { error: 'Product not found' };

        await writeDatabase
          .update(products)
          .set({ isShare: !product[0].isShare })
          .where(eq(products.productID, product[0].productID));

        revalidatePath('/list');
        return { success: true };
      } catch (error) {
        console.error('Error toggling status:', error);
        return { error: 'Failed to toggle status' };
      }
    } finally {
      span.end();
    }
  });
}

export async function deleteProduct(publicId: string) {
  const tracer = trace.getTracer('next-app');
  return await tracer.startActiveSpan('deleteProduct', async span => {
    try {
      const au = await getAuth();
      if (!au) return;

      try {
        // 1. Get product info
        const product = await readDatabase
          .select()
          .from(products)
          .where(and(eq(products.publicID, publicId), eq(products.creatorID, au)))
          .limit(1);

        if (!product || product.length === 0) return { error: 'Product not found' };
        const pid = product[0].productID;

        // 2. Check for sales
        // We need to check if any productDetail of this product is in salesDetails
        const pDetails = await readDatabase
          .select({ id: productDetails.productDetailID })
          .from(productDetails)
          .where(eq(productDetails.productID, pid));

        if (pDetails.length > 0) {
          const pDetailIds = pDetails.map(pd => pd.id);

          // If there are thousands of details, inArray might be slow, but for now it's fine.
          // Drizzle 'inArray' usage:
          const soldItems = await readDatabase.select().from(salesDetails);
          // We can't use inArray with an empty array, but we checked pDetails.length > 0
          // However, we need to import orRaw or just map it?
          // Let's iterate or assume small number for now.
          // Better: join productDetails

          const sold = await readDatabase
            .select()
            .from(salesDetails)
            .innerJoin(
              productDetails,
              eq(salesDetails.productDetailID, productDetails.productDetailID),
            )
            .where(eq(productDetails.productID, pid))
            .limit(1);

          if (sold.length > 0) {
            return { error: 'This design has been purchased and cannot be deleted.' };
          }
        }

        // 3. Delete from S3
        // Path format: user/<creatorID>/<productID>/
        const s3Path = `user/${au}/${pid}/`;
        await deleteFolder(s3Path);

        // 4. Delete from DB
        // First delete productDetails (manually to be safe, though cascade might handle it)
        await writeDatabase.delete(tags).where(eq(tags.productID, pid));
        await writeDatabase.delete(productDetails).where(eq(productDetails.productID, pid));
        await writeDatabase.delete(products).where(eq(products.productID, pid));

        revalidatePath('/list');
        return { success: true };
      } catch (error) {
        console.error('Error deleting product:', error);
        return { error: 'Failed to delete product' };
      }
    } finally {
      span.end();
    }
  });
}
