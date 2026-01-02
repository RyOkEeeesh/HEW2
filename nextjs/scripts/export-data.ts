
import { writeDatabase } from "../src/app/lib/_sql/sqlConnect";
import * as schema from "../src/app/lib/_sql/_schema";
import fs from "fs/promises";
import path from "path";

async function exportData() {
  console.log("Starting database export...");

  try {
    const data: Record<string, any[]> = {};

    // Users & Prefectures
    console.log("Exporting users & prefectures...");
    data.users = await writeDatabase.select().from(schema.users);
    data.prefectures = await writeDatabase.select().from(schema.prefectures);

    // Follows
    console.log("Exporting follows...");
    data.follows = await writeDatabase.select().from(schema.follows);

    // Products & Product Details
    console.log("Exporting products & productDetails...");
    data.products = await writeDatabase.select().from(schema.products);
    data.productDetails = await writeDatabase.select().from(schema.productDetails);

    // Tags & Categories
    console.log("Exporting tags & categories...");
    data.tags = await writeDatabase.select().from(schema.tags);
    data.categories = await writeDatabase.select().from(schema.categories);

    // Items (object, size, material)
    console.log("Exporting items (object, size, material)...");
    data.items = await writeDatabase.select().from(schema.object); // T_items
    data.sizes = await writeDatabase.select().from(schema.size);
    data.materials = await writeDatabase.select().from(schema.material);

    // Favorites
    console.log("Exporting favorites...");
    data.favorites = await writeDatabase.select().from(schema.favorite);

    // Payment
    console.log("Exporting payment...");
    data.payment = await writeDatabase.select().from(schema.payment);
    data.paymentMethods = await writeDatabase.select().from(schema.paymentMethods);


    // Sales & Sales Details
    console.log("Exporting sales & salesDetails...");
    data.sales = await writeDatabase.select().from(schema.sales);
    data.salesDetails = await writeDatabase.select().from(schema.salesDetails);

    // Delivery
    console.log("Exporting delivery...");
    data.delivery = await writeDatabase.select().from(schema.delivery);
    data.deliveryStatus = await writeDatabase.select().from(schema.deliveryStatus);
    data.deliveryCompany = await writeDatabase.select().from(schema.deliveryCompany);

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
