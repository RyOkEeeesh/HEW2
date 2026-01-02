import { material, object, size } from "@/app/lib/_sql/_schema";
import { readDatabase } from "@/app/lib/_sql/sqlConnect";
import { eq } from "drizzle-orm";
import "server-only";
export async function getAllMaterials() {
  try {
    const result = await readDatabase
      .select()
      .from(object)
      .innerJoin(material, eq(material.materialID, object.materialID))
      .innerJoin(size, eq(size.sizeID, object.sizeID));

    return { data: result, error: null };
  } catch (err) {
    return { data: null, error: err };
  }
}
