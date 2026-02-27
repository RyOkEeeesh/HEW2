import { material, object, size } from '@/app/lib/_sql/_schema';
import { readDatabase } from '@/app/lib/_sql/sqlConnect';
import { eq } from 'drizzle-orm';
import 'server-only';
export async function getAllMaterials(): Promise<
  | {
      T_items: {
        itemID: number;
        amount: number;
        sizeID: number;
        materialID: number;
        stock: number;
      };
      T_size: {
        sizeID: number;
        width: string;
        height: string;
        depth: string;
      };
      T_material: {
        materialID: number;
        name: string;
      };
    }[]
  | undefined
  | null
> {
  try {
    const result = await readDatabase
      .select()
      .from(object)
      .innerJoin(material, eq(material.materialID, object.materialID))
      .innerJoin(size, eq(size.sizeID, object.sizeID));
    return result.length == 0 ? undefined : result;
  } catch (err) {
    console.log(err);
    return null;
  }
}
