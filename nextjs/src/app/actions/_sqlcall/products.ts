import { eq, sql } from 'drizzle-orm';
import { material, object, size } from '@/app/lib/_sql/_schema/items';
import { productDetails, products } from '@/app/lib/_sql/_schema/products';
import { readDatabase } from '@/app/lib/_sql/sqlConnect';

export async function getAvailableMaterials(params: { productID: number }) {
  try {
    const variants = await readDatabase
      .select({
        productDetailID: productDetails.productDetailID,
        materialName: material.name,
        price: sql`${object.amount} + ${products.amount}`,
        size: {
          wid: size.width,
          hed: size.height,
          dep: size.depth,
        },
      })
      .from(productDetails)
      .innerJoin(object, eq(productDetails.object, object.itemID))
      .innerJoin(material, eq(object.materialID, material.materialID))
      .innerJoin(size, eq(object.sizeID, size.sizeID))
      .innerJoin(products, eq(productDetails.productID, products.productID))
      .where(eq(productDetails.productID, params.productID));

    return { success: true, data: variants };
  } catch (error) {
    console.error('素材取得エラー:', error);
    return { success: false, error: '素材の取得に失敗しました', data: [] };
  }
}
