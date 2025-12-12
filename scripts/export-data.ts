
import { db } from "../src/app/lib/_sql/sqlConnect";
import * as schema from "../src/app/lib/_sql/_schema";
import fs from "fs/promises";
import path from "path";

async function exportData() {
  console.log("Starting database export...");

  try {
    const data: Record<string, any[]> = {};

    // Users & Prefectures
    console.log("Exporting users & prefectures...");
    data.users = await db.select().from(schema.users);
    data.prefectures = await db.select().from(schema.prefectures);

    // Follows
    console.log("Exporting follows...");
    data.follows = await db.select().from(schema.follows);

    // Products & Product Details
    console.log("Exporting products & productDetails...");
    data.products = await db.select().from(schema.products);
    data.productDetails = await db.select().from(schema.productDetails);

    // Tags & Categories
    console.log("Exporting tags & categories...");
    data.tags = await db.select().from(schema.tags);
    data.categories = await db.select().from(schema.categories);

    // Items (object, size, material)
    console.log("Exporting items (object, size, material)...");
    data.items = await db.select().from(schema.object); // T_items
    data.sizes = await db.select().from(schema.size);
    data.materials = await db.select().from(schema.material);

    // Favorites
    console.log("Exporting favorites...");
    data.favorites = await db.select().from(schema.favorite);

    // Payment
    console.log("Exporting payment...");
    data.payment = await db.select().from(schema.payment);
    data.paymentMethods = await db.select().from(schema.paymentMethods);


    // Sales & Sales Details
    console.log("Exporting sales & salesDetails...");
    data.sales = await db.select().from(schema.sales);
    data.salesDetails = await db.select().from(schema.salesDetails);

    // Delivery
    console.log("Exporting delivery...");
    data.delivery = await db.select().from(schema.delivery);
    data.deliveryStatus = await db.select().from(schema.deliveryStatus);
    data.deliveryCompany = await db.select().from(schema.deliveryCompany);

    const outputPath = path.join(process.cwd(), "export-data.json");
    await fs.writeFile(outputPath, JSON.stringify(data, null, 2));

    console.log(`Export completed successfully! Data saved to ${outputPath}`);
  } catch (error) {
    console.error("Export failed:", error);
    process.exit(1);
  } finally {
      process.exit(0);
  }
}

exportData();
