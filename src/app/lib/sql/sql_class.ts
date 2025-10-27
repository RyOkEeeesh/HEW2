import { relations } from "drizzle-orm";
import {
  date,
  mysqlTable,
  serial,
  varchar,
  int,
  decimal,
} from "drizzle-orm/mysql-core";

//ユーザ
export const users = mysqlTable("T_users", {
  id: serial("C_user_id").notNull().primaryKey().autoincrement(),
  name: varchar("C_full_name", { length: 255 }),
  nickName: varchar("C_nickname", { length: 255 }).unique().notNull(),
  email: varchar("C_email", { length: 255 }).unique().notNull(),
  password: varchar("C_password", { length: 255 }).notNull(),
  birthday: date("C_birth_date"),
  phone: varchar("C_phone_number", { length: 20 }),
  introduction: varchar("C_introduction", { length: 255 }),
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

//フォロー
export const follows = mysqlTable("T_follows", {
  followUserID: int("C_follow_id").references(() => users.id),
  user: int("C_follow_id").references(() => users.id),
});

export const followsRelations = relations(follows, ({ one, many }) => ({
  user: one(users, {
    fields: [follows.user],
    references: [users.id],
  }),
  followUserID: many(users),
}));
//支払い区分
export const paymentMethods = mysqlTable("T_payment_methods", {
  paymentID: serial("C_payment_method_id").notNull().autoincrement(),
  paymentName: varchar("C_method_name", { length: 255 }).notNull().unique(),
});
export const paymentMethodsRelations = relations(
  paymentMethods,
  ({ many }) => ({
    payments: many(payment),
  }),
);
//支払い方法
export const payment = mysqlTable("T_payments", {
  payment_id: serial("C_payment_id").notNull().primaryKey().autoincrement(),
  userID: int("C_user_id").references(() => users.id),
  paymentMethodID: int("C_payment_method_id").references(
    () => paymentMethods.paymentID,
  ),
  paymentTypeID: int("C_payment_type_id"), //!←いらなくね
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

//都道府県
export const prefectures = mysqlTable("T_prefectures", {
  prefectureID: serial("C_prefecture_id")
    .notNull()
    .primaryKey()
    .autoincrement(),
  name: varchar("C_prefecture_name", { length: 255 }).notNull(),
});
export const prefecturesRelations = relations(prefectures, ({ many }) => ({
  users: many(users),
}));
//商品
export const products = mysqlTable("T_products", {
  productID: serial("C_product_id").notNull().autoincrement().primaryKey(),
  productName: varchar("C_product_name", { length: 255 }).notNull(),
  product_description: varchar("C_product_description", {
    length: 255,
  }).notNull(),
  creatorID: int("C_creator_id").references(() => users.id),
  listingDate: date("C_listing_date").notNull(),
  categoryID: int("C_category_id").references(() => categories.categoryID),
});
export const productsRelations = relations(products, ({ one }) => ({
  categorie: one(categories, {
    fields: [products.categoryID],
    references: [categories.categoryID],
  }),
}));
//カテゴリー
export const categories = mysqlTable("T_categories", {
  categoryID: serial("C_category_id").notNull().primaryKey().autoincrement(),
  categoryName: varchar("C_category_name", { length: 255 }).notNull().unique(),
});
export const categoriesRelations = relations(categories, ({ many }) => ({
  product: many(categories),
}));
//タグ
export const tags = mysqlTable("T_tags", {
  tagID: serial("C_tag_id").notNull().autoincrement().primaryKey(),
  tag: varchar("C_tag", { length: 255 }).notNull().unique(),
});
//商品詳細
export const productDetails = mysqlTable("T_product_details", {
  /*
  _product_detail_id INT AUTO_INCREMENT PRIMARY KEY,
  C_product_id INT,
  C_payment_type_id INT, //! ???????←これ価格じゃね
  C_delivery_id INT, //! ???????←ここで管理する必要なくね
  C_unit_price DECIMAL(10,2),
  FOREIGN KEY (C_product_id) REFERENCES T_products(C_product_id),
  FOREIGN KEY (C_delivery_id) REFERENCES T_deliveries(C_delivery_id)*/
  productDetailID: serial("_product_detail_id")
    .notNull()
    .autoincrement()
    .primaryKey(),
  productID: int("C_product_id").references(() => products.productID),
  value: int("value").notNull(),
  object: int("C_object_id")
    .notNull()
    .references(() => object.itemID), //!後で .sql内にないから追加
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

//物のお気に入り
export const favorite = mysqlTable("T_favorites", {
  favoriteID: serial("C_favorite_id").notNull().autoincrement().primaryKey(),
  productID: int("C_product_detail_id")
    .notNull()
    .references(() => productDetails.productDetailID),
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
//サイズ
export const size = mysqlTable("T_sizes", {
  sizeID: serial("C_size_id").notNull().autoincrement().primaryKey(),
  height: decimal("C_height", { precision: 5, scale: 2 }),
  width: decimal("C_width", { precision: 5, scale: 2 }),
  depth: decimal("C_depth", { precision: 5, scale: 2 }),
  //! 単位って計算で出すもんじゃね
});
export const sizeRelations = relations(size, ({ many }) => ({
  object: many(object),
}));
//材質
export const material = mysqlTable("T_materials", {
  materialID: serial("C_material_id").notNull().autoincrement().primaryKey(),
  materialName: varchar("C_material_name", { length: 255 }).notNull().unique(),
  detail: varchar("C_detail", { length: 255 }).notNull().unique(), //! add
});
export const materialRelations = relations(material, ({ many }) => ({
  object: many(object),
}));
//もの
export const object = mysqlTable("T_items", {
  itemID: serial("C_item_id").notNull().autoincrement().primaryKey(),
  sizeID: int("C_size_id")
    .notNull()
    .references(() => size.sizeID),
  materialID: int("C_material_id")
    .notNull()
    .references(() => material.materialID),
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
//売上明細
export const salesDetails = mysqlTable("T_sales_details", {
  detailsID: serial("C_detail_id").notNull().autoincrement().primaryKey(),
  salesID: int("C_sales_id")
    .notNull()
    .references(() => sales.salesID),
  quantity: int("C_quantity").notNull(),
  price: int("C_price").notNull(),
});
export const salesDetailsRelations = relations(salesDetails, ({ one }) => ({
  sales: one(sales, {
    fields: [salesDetails.salesID],
    references: [sales.salesID],
  }),
}));
//セールス
export const sales = mysqlTable("T_sales", {
  salesID: serial("C_sales_id").notNull().autoincrement().primaryKey(),
  userID: serial("C_user_id")
    .notNull()
    .references(() => users.id),
  saleDate: date("C_sales_date").notNull(),
  deliveryID: int("C_delivery_id")
    .notNull()
    .references(() => delivery.deliveryID), //! add
});
export const salesRelations = relations(sales, ({ many, one }) => ({
  salesDetails: many(salesDetails),
  delivery: one(delivery, {
    fields: [sales.deliveryID],
    references: [delivery.deliveryID],
  }), ///! 1対1じゃね
}));

//配送
export const delivery = mysqlTable("T_deliveries", {
  deliveryID: serial("C_delivery_id").notNull().autoincrement().primaryKey(),
  deliveryCompanyID: int("C_delivery_company_id")
    .notNull()
    .references(() => deliveryCompanies.deliveryCompanyID),
  deliveryStatusID: int("C_delivery_status_id")
    .notNull()
    .references(() => deliveryStatus.deliveryStatusID),
  destinationAddress: varchar("C_destination_address", {
    length: 255,
  }).notNull(),
  trackingNumber: varchar("C_tracking_number", { length: 255 }).notNull(),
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
//配送業者
export const deliveryCompanies = mysqlTable("T_delivery_companies", {
  deliveryCompanyID: serial("C_delivery_company_id")
    .notNull()
    .autoincrement()
    .primaryKey(),
  company: varchar("C_company_name", { length: 255 }).notNull().unique(),
});
export const deliveryCompaniesRelations = relations(
  deliveryCompanies,
  ({ many }) => ({
    delivery: many(delivery),
  }),
);

//配送ステータス
export const deliveryStatus = mysqlTable("T_delivery_statuses", {
  deliveryStatusID: serial("C_delivery_status_id")
    .notNull()
    .autoincrement()
    .primaryKey(),
  status: varchar("C_status", { length: 255 }).notNull().unique(),
});
export const deliveryStatusRelations = relations(
  deliveryStatus,
  ({ many }) => ({
    delivery: many(delivery),
  }),
);
