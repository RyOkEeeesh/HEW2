"use server";

import { getAuth } from "@/app/actions/user/utilities/authentication";
import { products } from "@/app/lib/_sql/_schema";
import { writeDatabase } from "@/app/lib/_sql/sqlConnect";
import { save3dFile, saveImage } from "@/app/lib/files/contants";
import { redirect } from "next/navigation";
import { randomUUID } from "crypto";

export async function UploadFile(params: { image: string; glb: Blob }) {
  const a = await getAuth();
  if (!a.data) return;
  console.log("saveProcess");
  try {
    const t = await writeDatabase
      .insert(products)
      .values({
        name: randomUUID(),
        description: "",
        isShare: false,
        listingDate: new Date().toISOString(),
        creatorID: a.data,
      })
      .returning();
    if (t.length !== 1) throw "database input error";
    console.log("updateDB");

    const base64Data = params.image.replace(/^data:image\/\w+;base64,/, "");
    const buffer = Buffer.from(base64Data, "base64");
    await saveImage(`user/${a.data}/${t[0].productID}/main.png`, buffer);
    console.log("saveImage");

    const glbBuffer = Buffer.from(await params.glb.arrayBuffer());
    await save3dFile(`user/${a.data}/${t[0].productID}/3d.glb`, glbBuffer);
    console.log("save3dFile");
    return `/listing/${t[0].publicID}`;
  } catch (err) {
    console.error(err);
  }
}
