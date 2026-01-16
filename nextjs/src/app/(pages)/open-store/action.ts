"use server";

import { auth } from "@/auth";
import { readDatabase,writeDatabase } from "@/app/lib/_sql/sqlConnect";
import { products, tags, categories } from "@/app/lib/_sql/_schema";
import fs from "fs/promises";
import path from "path";
import { redirect } from "next/navigation";

export async function createProductAction(formData: FormData) {
  const session = await auth();
  if (!session?.user?.email) {
    throw new Error("Unauthorized");
  }

  // Fetch true user ID from DB based on auth email
  const userRecord = await readDatabase.query.users.findFirst({
    where: (users, { eq }) => eq(users.email, session.user!.email!),
  });

  if (!userRecord) {
    throw new Error("User not found");
  }

  const userId = userRecord.id;

  const name = formData.get("name") as string;
  const description = formData.get("description") as string;
  const price = parseInt(formData.get("amount") as string);
  const imageFile = formData.get("image") as File;
  const tagsString = formData.get("tags") as string; // JSON string of tags array

  const tagList: string[] = JSON.parse(tagsString || "[]");

  if (!name || !imageFile) {
    return { error: "Missing required fields" };
  }

  try {
    // 1. Insert Product
    const [newProduct] = await writeDatabase
      .insert(products)
      .values({
        name,
        description,
        creatorID: userId,
        listingDate: new Date().toISOString(),
        amount: price,
      })
      .returning();

    const productId = newProduct.productID;

    // 2. Handle Tags
    for (const tagName of tagList) {
      // Find or create category found
      let categoryId: number;
      const existingCategory = await readDatabase.query.categories.findFirst({
        where: (cat, { eq }) => eq(cat.name, tagName),
      });

      if (existingCategory) {
        categoryId = existingCategory.categoriesID;
      } else {
        const [newCat] = await writeDatabase
          .insert(categories)
          .values({ name: tagName })
          .returning();
        categoryId = newCat.categoriesID;
      }

      // Link tag
      await writeDatabase.insert(tags).values({
        productID: productId,
        categorieID: categoryId,
      });
    }

    // 3. File System Operations
    // Path: public/user/[userId]/[productId]
    const dirPath = path.join(
      process.cwd(),
      "public",
      "user",
      userId.toString(),
      productId.toString(),
    );

    await fs.mkdir(dirPath, { recursive: true });

    // Save Image
    const arrayBuffer = await imageFile.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    await fs.writeFile(path.join(dirPath, "main.png"), buffer);

    // Save list.json (Empty as per Design Only requirement)
    await fs.writeFile(
      path.join(dirPath, "list.json"),
      JSON.stringify([], null, 2),
    );
  } catch (error) {
    console.error("Error creating product:", error);
    return { error: "Failed to create product" };
  }

  redirect("/");
}
