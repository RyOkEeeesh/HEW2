import { material } from "@/app/lib/_sql/_schema";
import { db } from "@/app/lib/_sql/sqlConnect";
import "server-only";
export async function getAllMaterials() {
  try {
    const result = await db.select().from(material);
    return { data: result, error: null };
  } catch (err) {
    return { data: null, error: err };
  }
}
