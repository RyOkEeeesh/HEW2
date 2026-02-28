import { writeDatabase } from '../src/database/sqlConnect';
import * as schema from '../src/database/schema';
import fs from 'fs/promises';
import path from 'path';
import { sql } from 'drizzle-orm';

async function importData() {
  console.log('Starting database import...');

  try {
    const inputPath = path.join(process.cwd(), 'export-data.json');
    const dataContent = await fs.readFile(inputPath, 'utf-8');
    const data = JSON.parse(dataContent);

    // 1. DELETE EXISTING DATA (Child -> Parent)
    console.log('Deleting existing data...');

    // Order matters greatly here to avoid foreign key constraint violations
    await writeDatabase.delete(schema.delivery);
    await writeDatabase.delete(schema.salesDetails);
    await writeDatabase.delete(schema.sales);
    await writeDatabase.delete(schema.payment);
    await writeDatabase.delete(schema.favorite);
    await writeDatabase.delete(schema.tags);
    // productDetails depends on products AND items(object)
    await writeDatabase.delete(schema.productDetails);
    // products depends on users
    await writeDatabase.delete(schema.products);
    await writeDatabase.delete(schema.follows);
    // users depends on prefectures
    await writeDatabase.delete(schema.users);

    await writeDatabase.delete(schema.prefectures);
    await writeDatabase.delete(schema.object); // items
    await writeDatabase.delete(schema.size);
    await writeDatabase.delete(schema.material);
    await writeDatabase.delete(schema.deliveryStatus);
    await writeDatabase.delete(schema.deliveryCompany);
    await writeDatabase.delete(schema.categories);
    await writeDatabase.delete(schema.paymentMethods);

    console.log('Deletion complete.');

    // 2. INSERT NEW DATA (Parent -> Child)
    console.log('Inserting new data...');

    // Independent tables (or root dependencies)
    if (data.prefectures?.length)
      await writeDatabase
        .insert(schema.prefectures)
        .overridingSystemValue()
        .values(data.prefectures);
    // Users (depend on prefectures if linked, but usually high level)
    if (data.users?.length)
      await writeDatabase.insert(schema.users).overridingSystemValue().values(data.users);
    if (data.categories?.length)
      await writeDatabase.insert(schema.categories).overridingSystemValue().values(data.categories);
    if (data.sizes?.length)
      await writeDatabase.insert(schema.size).overridingSystemValue().values(data.sizes);
    if (data.materials?.length)
      await writeDatabase.insert(schema.material).overridingSystemValue().values(data.materials);

    // Items (depends on size, material)
    if (data.items?.length)
      await writeDatabase.insert(schema.object).overridingSystemValue().values(data.items);

    if (data.deliveryStatus?.length)
      await writeDatabase
        .insert(schema.deliveryStatus)
        .overridingSystemValue()
        .values(data.deliveryStatus);
    if (data.deliveryCompany?.length)
      await writeDatabase
        .insert(schema.deliveryCompany)
        .overridingSystemValue()
        .values(data.deliveryCompany);
    if (data.paymentMethods?.length)
      await writeDatabase
        .insert(schema.paymentMethods)
        .overridingSystemValue()
        .values(data.paymentMethods);

    // Products (depends on users)
    if (data.products?.length)
      await writeDatabase.insert(schema.products).overridingSystemValue().values(data.products);

    // Product Details (depends on products, items)
    if (data.productDetails?.length)
      await writeDatabase
        .insert(schema.productDetails)
        .overridingSystemValue()
        .values(data.productDetails);

    // Tags (depends on categories, products)
    if (data.tags?.length)
      await writeDatabase.insert(schema.tags).overridingSystemValue().values(data.tags);

    // Favorites (depends on users, productDetails)
    if (data.favorites?.length)
      await writeDatabase.insert(schema.favorite).overridingSystemValue().values(data.favorites);

    // Payment (depends on users, paymentMethods)
    if (data.payment?.length)
      await writeDatabase.insert(schema.payment).overridingSystemValue().values(data.payment);

    // Sales (depends on users)
    if (data.sales?.length)
      await writeDatabase.insert(schema.sales).overridingSystemValue().values(data.sales);

    // Sales Details (depends on sales, productDetails)
    if (data.salesDetails?.length)
      await writeDatabase
        .insert(schema.salesDetails)
        .overridingSystemValue()
        .values(data.salesDetails);

    // Delivery (depends on sales, deliveryCompany, deliveryStatus)
    // Delivery ID is UUID, likely not generated always as identity (usually default gen_random_uuid())
    if (data.delivery?.length) await writeDatabase.insert(schema.delivery).values(data.delivery);

    // Follows (depends on users)
    if (data.follows?.length)
      await writeDatabase.insert(schema.follows).overridingSystemValue().values(data.follows);

    // Reset sequences mostly for auto-increment IDs to avoid collisions on new inserts
    // This is optional but good practice if we want to add more data later.
    // PostgreSQL sequence resetting is a bit manual, assuming standard naming.
    // For now, we assume the IDs in JSON are consistent and we just hard insert them.
    // Since we explicitly provide IDs in values(), Postgres usually overrides the sequence but doesn't auto-update it.
    // So future inserts might fail. Ideally we updates sequences.

    console.log('Updating sequences...');
    const tablesWithIdentity = [
      { table: 'T_users', column: 'C_user_id' },
      { table: 'T_products', column: 'C_product_id' },
      { table: 'T_items', column: 'C_item_id' },
      { table: 'T_sales', column: 'C_sales_id' },
      { table: 'T_product_details', column: 'C_product_detail_id' },
      { table: 'T_sales_details', column: 'C_detail_id' },
      { table: 'T_tags', column: 'C_tag_id' },
      { table: 'T_favorites', column: 'C_favorite_id' },
      { table: 'T_follows', column: 'C_follow_id' },
      { table: 'T_categories', column: 'C_categories_id' },
      { table: 'T_size', column: 'C_size_id' },
      { table: 'T_material', column: 'C_material_id' },
      { table: 'T_delivery_status', column: 'C_status_id' },
      { table: 'T_delivery_company', column: 'C_company_id' },
      { table: 'T_payment_methods', column: 'C_payment_method_id' },
      { table: 'T_payments', column: 'C_payment_id' },
      { table: 'T_prefectures', column: 'C_prefecture_id' },
    ];

    for (const { table, column } of tablesWithIdentity) {
      try {
        // Quotes are needed for mixed-case/case-sensitive table names
        await writeDatabase.execute(
          sql.raw(
            `SELECT setval(pg_get_serial_sequence('"${table}"', '${column}'), MAX("${column}")) FROM "${table}";`,
          ),
        );
      } catch (e) {
        console.warn(`Failed to reset sequence for ${table}:`, e);
      }
    }

    console.log(`Import completed successfully! Data loaded from ${inputPath}`);
    process.exit(0);
  } catch (error) {
    console.error('Import failed:', error);
    process.exit(1);
  }
}

importData();
