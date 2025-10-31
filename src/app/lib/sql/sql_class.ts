/**
 * @fileoverview データベーススキーマ定義
 *
 * ## テーブル一覧
 *
 * ### マスタテーブル
 * - `material`: 素材マスタ (materialID, materialName, detail)
 * - `size`: サイズマスタ (sizeID, height, width, depth)
 * - `categories`: カテゴリーマスタ
 * - `prefectures`: 都道府県マスタ
 * - `paymentMethods`: 支払い方法マスタ
 * - `deliveryStatus`: 配送ステータスマスタ
 * - `deliveryCompanies`: 配送業者マスタ
 * - `tags`: タグマスタ
 *
 * ### メインテーブル
 * - `users`: ユーザー情報
 * - `products`: 商品基本情報
 * - `productDetails`: 商品詳細情報 (価格、アイテムとの紐付け)
 * - `object`: アイテム(物)情報
 * - `sales`: 売上情報
 * - `salesDetails`: 売上明細情報
 * - `delivery`: 配送情報
 *
 * ### 関連テーブル
 * - `favorite`: お気に入り
 * - `follows`: フォロー関係
 * - `payment`: 支払い情報
 */

import { Many, not, relations } from "drizzle-orm";
import {
  date,
  mysqlTable,
  serial,
  varchar,
  int,
  decimal,
} from "drizzle-orm/mysql-core";

/**
 * ユーザーテーブル (T_users)
 *
 * @description アプリケーションのユーザー情報を管理
 *
 * @example
 * ```typescript
 * // ユーザーの取得
 * const users = await db.select().from(users);
 *
 * // ユーザーの登録
 * await db.insert(users).values({
 *   nickName: "user123",
 *   email: "user@example.com",
 *   password: "hashed_password"
 * });
 * ```
 */
export const users = mysqlTable("T_users", {
  /** ユーザーID - serial().notNull().primaryKey().autoincrement() */
  id: serial("C_user_id").notNull().primaryKey().autoincrement(),
  /** 氏名 - varchar(255) */
  name: varchar("C_full_name", { length: 255 }),
  /** ニックネーム - varchar(255).unique().notNull() */
  nickName: varchar("C_nickname", { length: 255 }).unique().notNull(),
  /** メールアドレス - varchar(255).unique().notNull() */
  email: varchar("C_email", { length: 255 }).unique().notNull(),
  /** パスワード - varchar(255).notNull() */
  password: varchar("C_password", { length: 255 }).notNull(),
  /** 生年月日 - date() */
  birthday: date("C_birth_date"),
  /** 電話番号 - varchar(20) */
  phone: varchar("C_phone_number", { length: 20 }),
  /** 自己紹介 - varchar(255) */
  introduction: varchar("C_introduction", { length: 255 }),
  /** 都道府県ID - int().references(prefectures.prefectureID) */
  prefecture: int("C_prefecture_id").references(() => prefectures.prefectureID),
});

export const usersRelations = relations(users, ({ many, one }) => ({
  followers: many(follows),
  following: one(follows),
  favorite: many(favorite),
  prefectures: one(prefectures, {
    fields: [users.prefecture],
    references: [prefectures.prefectureID],
  }),
  payment: one(payment),
}));

/**
 * フォローテーブル (T_follows)
 *
 * @description ユーザー間のフォロー関係を管理
 */
export const follows = mysqlTable("T_follows", {
  /** フォローユーザーID - int().references(users.id) */
  followUserID: int("C_follow_id").references(() => users.id),
  /** ユーザーID - int().references(users.id) */
  user: int("C_follow_id").references(() => users.id),
});

export const followsRelations = relations(follows, ({ one, many }) => ({
  user: one(users, {
    fields: [follows.user],
    references: [users.id],
  }),
  followUserID: many(users),
}));
/**
 * 支払い方法マスタテーブル (T_payment_methods)
 *
 * @description 利用可能な支払い方法の種類を管理
 */
export const paymentMethods = mysqlTable("T_payment_methods", {
  /** 支払い方法ID - serial().notNull().autoincrement() */
  paymentID: serial("C_payment_method_id").notNull().autoincrement(),
  /** 支払い方法名 - varchar(255).notNull().unique() */
  paymentName: varchar("C_method_name", { length: 255 }).notNull().unique(),
});
export const paymentMethodsRelations = relations(
  paymentMethods,
  ({ many }) => ({
    payments: many(payment),
  }),
);
/**
 * 支払い情報テーブル (T_payments)
 *
 * @description ユーザーの支払い情報を管理
 */
export const payment = mysqlTable("T_payments", {
  /** 支払いID - serial().notNull().primaryKey().autoincrement() */
  payment_id: serial("C_payment_id").notNull().primaryKey().autoincrement(),
  /** ユーザーID - int().references(users.id) */
  userID: int("C_user_id").references(() => users.id),
  /** 支払い方法ID - int().references(paymentMethods.paymentID) */
  paymentMethodID: int("C_payment_method_id").references(
    () => paymentMethods.paymentID,
  ),
});
export const paymentRelations = relations(payment, ({ one }) => ({
  user: one(users, {
    fields: [payment.userID],
    references: [users.id],
  }),
  paymentMethod: one(paymentMethods, {
    fields: [payment.paymentMethodID],
    references: [paymentMethods.paymentID],
  }),
}));

/**
 * 都道府県マスタテーブル (T_prefectures)
 *
 * @description 日本の都道府県情報を管理
 */
export const prefectures = mysqlTable("T_prefectures", {
  /** 都道府県ID - serial().notNull().primaryKey().autoincrement() */
  prefectureID: serial("C_prefecture_id")
    .notNull()
    .primaryKey()
    .autoincrement(),
  /** 都道府県名 - varchar(255).notNull() */
  name: varchar("C_prefecture_name", { length: 255 }).notNull(),
});
export const prefecturesRelations = relations(prefectures, ({ many }) => ({
  users: many(users),
}));
/**
 * 商品テーブル (T_products)
 *
 * @description ユーザーが作成した商品の基本情報を管理するテーブル
 *
 * @example
 * ```typescript
 * // 商品の取得
 * const allProducts = await db.select().from(products);
 *
 * // 商品の挿入
 * await db.insert(products).values({
 *   productName: "オリジナルTシャツ",
 *   product_description: "かっこいいデザイン",
 *   creatorID: 1,
 *   listingDate: new Date(),
 *   categoryID: 1
 * });
 * ```
 *
 * @see {@link productDetails} 商品の詳細情報
 * @see {@link categories} カテゴリー情報
 */
export const products = mysqlTable("T_products", {
  /** 商品ID - serial().notNull().autoincrement().primaryKey() */
  productID: serial("C_product_id").notNull().autoincrement().primaryKey(),
  /** 商品名 - varchar(255).notNull() */
  productName: varchar("C_product_name", { length: 255 }).notNull(),
  /** 商品説明 - varchar(255).notNull() */
  product_description: varchar("C_product_description", {
    length: 255,
  }).notNull(),
  /** 作成者ID - int().references(users.id) */
  creatorID: int("C_creator_id").references(() => users.id),
  /** 出品日 - date().notNull() */
  listingDate: date("C_listing_date").notNull(),
  /** カテゴリーID - int() */
  categoryID: int("C_category_id"),
});
export const productsRelations = relations(products, ({ one, many }) => ({
  tags: many(tags),
  creator: one(users, {
    fields: [products.creatorID],
    references: [users.id],
  }),
}));
/**
 * カテゴリーマスタテーブル (T_categories)
 *
 * @description 商品のカテゴリー情報を管理
 */
export const categories = mysqlTable("T_categories", {
  /** カテゴリーID - serial().notNull().primaryKey().autoincrement() */
  categoryID: serial("C_category_id").notNull().primaryKey().autoincrement(),
  /** カテゴリー名 - varchar(255).notNull().unique() */
  categoryName: varchar("C_category_name", { length: 255 }).notNull().unique(),
});
export const categoriesRelations = relations(categories, ({ many }) => ({
  tags: many(categories),
}));
/**
 * タグマスタテーブル (T_tags)
 *
 * @description 商品に付けるタグ情報を管理
 */
export const tags = mysqlTable("T_tags", {
  /** タグID - serial().notNull().autoincrement().primaryKey() */
  tagID: serial("C_tag_id").notNull().autoincrement().primaryKey(),
  /** タグ名 - varchar(255).notNull().unique() */
  categorieID: int("C_categorie_id")
    .notNull()
    .references(() => categories.categoryID),
  productID: int("C_product_id")
    .notNull()
    .references(() => products.productID),
});
export const tagsRelations = relations(tags, ({ many, one }) => ({}));
/**
 * 商品詳細テーブル (T_product_details)
 *
 * @description 商品とアイテム(物)の関連情報を管理するテーブル
 * 商品の価格やサイズ・素材などの詳細情報を保持
 *
 * @example
 * ```typescript
 * // 商品詳細の取得
 * const details = await db.select().from(productDetails)
 *   .where(eq(productDetails.productID, 1));
 *
 * // 商品詳細の挿入
 * await db.insert(productDetails).values({
 *   productID: 1,
 *   value: 2980,
 *   object: 5
 * });
 * ```
 *
 * @see {@link products} 商品基本情報
 * @see {@link object} アイテム(物)情報
 */
export const productDetails = mysqlTable("T_product_details", {
  /** 商品詳細ID - serial().notNull().autoincrement().primaryKey() */
  productDetailID: serial("_product_detail_id")
    .notNull()
    .autoincrement()
    .primaryKey(),
  /** 商品ID - int().references(products.productID) */
  productID: int("C_product_id").references(() => products.productID),
  /** 値段 - int().notNull() */
  value: int("value").notNull(),
  /** アイテムID - int().notNull().references(object.itemID) */
  object: int("C_object_id")
    .notNull()
    .references(() => object.itemID),
});
export const productDetailsRelations = relations(
  productDetails,
  ({ many, one }) => ({
    favorite: many(favorite),
    object: one(object, {
      fields: [productDetails.object],
      references: [object.itemID],
    }),
  }),
);

/**
 * お気に入りテーブル (T_favorites)
 *
 * @description ユーザーがお気に入りに追加した商品を管理
 */
export const favorite = mysqlTable("T_favorites", {
  /** お気に入りID - serial().notNull().autoincrement().primaryKey() */
  favoriteID: serial("C_favorite_id").notNull().autoincrement().primaryKey(),
  /** 商品詳細ID - int().notNull().references(productDetails.productDetailID) */
  productID: int("C_product_detail_id")
    .notNull()
    .references(() => productDetails.productDetailID),
  /** ユーザーID - int().notNull().references(users.id) */
  userID: int("C_user_id")
    .notNull()
    .references(() => users.id),
});
export const favoriteRelations = relations(favorite, ({ one }) => ({
  user: one(users, {
    fields: [favorite.userID],
    references: [users.id],
  }),
  products: one(productDetails, {
    fields: [favorite.productID],
    references: [productDetails.productDetailID],
  }),
}));
/**
 * サイズマスタテーブル (T_sizes)
 *
 * @description 商品のサイズ情報(縦・横・奥行)を管理
 */
export const size = mysqlTable("T_sizes", {
  /** サイズID - serial().notNull().autoincrement().primaryKey() */
  sizeID: serial("C_size_id").notNull().autoincrement().primaryKey(),
  /** 高さ - decimal(5, 2) */
  height: decimal("C_height", { precision: 5, scale: 2 }),
  /** 幅 - decimal(5, 2) */
  width: decimal("C_width", { precision: 5, scale: 2 }),
  /** 奥行 - decimal(5, 2) */
  depth: decimal("C_depth", { precision: 5, scale: 2 }),
});
export const sizeRelations = relations(size, ({ many }) => ({
  object: many(object),
}));
/**
 * 素材マスタテーブル (T_materials)
 *
 * @description 商品の素材情報を管理
 */
export const material = mysqlTable("T_materials", {
  /** 素材ID - serial().notNull().autoincrement().primaryKey() */
  materialID: serial("C_material_id").notNull().autoincrement().primaryKey(),
  /** 素材名 - varchar(255).notNull().unique() */
  materialName: varchar("C_material_name", { length: 255 }).notNull().unique(),
  /** 詳細説明 - varchar(255).notNull().unique() */
  detail: varchar("C_detail", { length: 255 }).notNull().unique(), //! add
});
export const materialRelations = relations(material, ({ many }) => ({
  object: many(object),
}));
/**
 * アイテム(物)テーブル (T_items)
 *
 * @description 実際の物理的なアイテムの情報(サイズ、素材、在庫)を管理
 */
export const object = mysqlTable("T_items", {
  /** アイテムID - serial().notNull().autoincrement().primaryKey() */
  itemID: serial("C_item_id").notNull().autoincrement().primaryKey(),
  /** サイズID - int().notNull().references(size.sizeID) */
  sizeID: int("C_size_id")
    .notNull()
    .references(() => size.sizeID),
  /** 素材ID - int().notNull().references(material.materialID) */
  materialID: int("C_material_id")
    .notNull()
    .references(() => material.materialID),
  /** 在庫数 - int().notNull() */
  stock: int("C_stock").notNull(),
});
export const objectRelations = relations(object, ({ one, many }) => ({
  size: one(size, {
    fields: [object.sizeID],
    references: [size.sizeID],
  }),
  material: one(material, {
    fields: [object.materialID],
    references: [material.materialID],
  }),
  productDetails: many(productDetails),
}));
/**
 * 売上明細テーブル (T_sales_details)
 *
 * @description 売上の詳細情報(商品、数量、価格)を管理
 */
export const salesDetails = mysqlTable("T_sales_details", {
  /** 明細ID - serial().notNull().autoincrement().primaryKey() */
  detailsID: serial("C_detail_id").notNull().autoincrement().primaryKey(),
  /** 売上ID - int().notNull().references(sales.salesID) */
  salesID: int("C_sales_id")
    .notNull()
    .references(() => sales.salesID),
  /** 数量 - int().notNull() */
  quantity: int("C_quantity").notNull(),
  /** 価格 - int().notNull() */
  price: int("C_price").notNull(),
});
export const salesDetailsRelations = relations(salesDetails, ({ one }) => ({
  sales: one(sales, {
    fields: [salesDetails.salesID],
    references: [sales.salesID],
  }),
}));
/**
 * 売上テーブル (T_sales)
 *
 * @description 売上の基本情報(ユーザー、日付、配送)を管理
 */
export const sales = mysqlTable("T_sales", {
  /** 売上ID - serial().notNull().autoincrement().primaryKey() */
  salesID: serial("C_sales_id").notNull().autoincrement().primaryKey(),
  /** ユーザーID - serial().notNull().references(users.id) */
  userID: serial("C_user_id")
    .notNull()
    .references(() => users.id),
  /** 売上日 - date().notNull() */
  saleDate: date("C_sales_date").notNull(),
  /** 配送ID - int().notNull().references(delivery.deliveryID) */
  deliveryID: int("C_delivery_id")
    .notNull()
    .references(() => delivery.deliveryID), //! add
});
export const salesRelations = relations(sales, ({ many, one }) => ({
  salesDetails: many(salesDetails),
  delivery: one(delivery, {
    fields: [sales.deliveryID],
    references: [delivery.deliveryID],
  }),
}));

/**
 * 配送テーブル (T_deliveries)
 *
 * @description 配送情報(配送業者、ステータス、住所、追跡番号)を管理
 */
export const delivery = mysqlTable("T_deliveries", {
  /** 配送ID - serial().notNull().autoincrement().primaryKey() */
  deliveryID: serial("C_delivery_id").notNull().autoincrement().primaryKey(),
  /** 配送業者ID - int().notNull().references(deliveryCompanies.deliveryCompanyID) */
  deliveryCompanyID: int("C_delivery_company_id")
    .notNull()
    .references(() => deliveryCompanies.deliveryCompanyID),
  /** 配送ステータスID - int().notNull().references(deliveryStatus.deliveryStatusID) */
  deliveryStatusID: int("C_delivery_status_id")
    .notNull()
    .references(() => deliveryStatus.deliveryStatusID),
  /** 配送先住所 - varchar(255).notNull() */
  destinationAddress: varchar("C_destination_address", {
    length: 255,
  }).notNull(),
  /** 追跡番号 - varchar(255).notNull() */
  trackingNumber: varchar("C_tracking_number", { length: 255 }).notNull(),
  /** 配送日 - date().notNull() */
  deliveryDate: date("C_delivery_date").notNull(),
});
export const deliveryRelations = relations(delivery, ({ one }) => ({
  sales: one(sales),

  deliveryStatus: one(deliveryStatus, {
    fields: [delivery.deliveryStatusID],
    references: [deliveryStatus.deliveryStatusID],
  }),
  deliveryCompanies: one(deliveryCompanies, {
    fields: [delivery.deliveryCompanyID],
    references: [deliveryCompanies.deliveryCompanyID],
  }),
}));
/**
 * 配送ステータスマスタテーブル (T_delivery_statuses)
 *
 * @description 配送のステータス情報を管理
 */
export const deliveryStatus = mysqlTable("T_delivery_statuses", {
  /** 配送ステータスID - serial().notNull().autoincrement().primaryKey() */
  deliveryStatusID: serial("C_delivery_status_id")
    .notNull()
    .autoincrement()
    .primaryKey(),
  /** ステータス名 - varchar(255).notNull().unique() */
  status: varchar("C_status", { length: 255 }).notNull().unique(),
});
export const deliveryStatusRelations = relations(
  deliveryStatus,
  ({ many }) => ({
    delivery: many(delivery),
  }),
);
/**
 * 配送業者マスタテーブル (T_delivery_companies)
 *
 * @description 配送業者の情報を管理
 */
export const deliveryCompanies = mysqlTable("T_delivery_companies", {
  /** 配送業者ID - serial().notNull().autoincrement().primaryKey() */
  deliveryCompanyID: serial("C_delivery_company_id")
    .notNull()
    .autoincrement()
    .primaryKey(),
  /** 業者名 - varchar(255).notNull().unique() */
  company: varchar("C_company_name", { length: 255 }).notNull().unique(),
});
export const deliveryCompaniesRelations = relations(
  deliveryCompanies,
  ({ many }) => ({
    delivery: many(delivery),
  }),
);

// ===== 型定義 =====
// これらの型を使用することで、VSCodeのインテリセンスが改善されます

/** ユーザーの型定義 */
export type User = typeof users.$inferSelect;
/** ユーザー挿入時の型定義 */
export type NewUser = typeof users.$inferInsert;

/** 商品の型定義 */
export type Product = typeof products.$inferSelect;
/** 商品挿入時の型定義 */
export type NewProduct = typeof products.$inferInsert;

/** 商品詳細の型定義 */
export type ProductDetail = typeof productDetails.$inferSelect;
/** 商品詳細挿入時の型定義 */
export type NewProductDetail = typeof productDetails.$inferInsert;

/** 素材の型定義 */
export type Material = typeof material.$inferSelect;
/** 素材挿入時の型定義 */
export type NewMaterial = typeof material.$inferInsert;

/** サイズの型定義 */
export type Size = typeof size.$inferSelect;
/** サイズ挿入時の型定義 */
export type NewSize = typeof size.$inferInsert;

/** カテゴリーの型定義 */
export type Category = typeof categories.$inferSelect;
/** カテゴリー挿入時の型定義 */
export type NewCategory = typeof categories.$inferInsert;

/** 配送情報の型定義 */
export type Delivery = typeof delivery.$inferSelect;
/** 配送情報挿入時の型定義 */
export type NewDelivery = typeof delivery.$inferInsert;

/** 売上の型定義 */
export type Sale = typeof sales.$inferSelect;
/** 売上挿入時の型定義 */
export type NewSale = typeof sales.$inferInsert;

// ===== テーブル情報まとめ =====
/**
 * データベーステーブル一覧
 *
 * 各テーブルの詳細:
 * - users: ユーザー情報
 * - products: 商品基本情報
 * - productDetails: 商品詳細情報
 * - categories: カテゴリーマスタ
 * - material: 素材マスタ (materialName, detail)
 * - size: サイズマスタ (height, width, depth)
 * - prefectures: 都道府県マスタ
 * - paymentMethods: 支払い方法マスタ
 * - deliveryStatus: 配送ステータスマスタ
 * - deliveryCompanies: 配送業者マスタ
 * - sales: 売上情報
 * - delivery: 配送情報
 */
export const tables = {
  /** ユーザーテーブル */
  users,
  /** 商品テーブル */
  products,
  /** 商品詳細テーブル */
  productDetails,
  /** カテゴリーマスタ */
  categories,
  /** 素材マスタ - columns: materialID, materialName, detail */
  material,
  /** サイズマスタ - columns: sizeID, height, width, depth */
  size,
  /** 都道府県マスタ */
  prefectures,
  /** 支払い方法マスタ */
  paymentMethods,
  /** 配送ステータスマスタ */
  deliveryStatus,
  /** 配送業者マスタ */
  deliveryCompanies,
  /** 売上テーブル */
  sales,
  /** 配送テーブル */
  delivery,
  /** お気に入りテーブル */
  favorite,
  /** フォローテーブル */
  follows,
  /** 支払い情報テーブル */
  payment,
  /** タグマスタ */
  tags,
  /** アイテム(物)テーブル */
  object,
  /** 売上明細テーブル */
  salesDetails,
} as const;
