/**
 * @fileoverview マスタチE�Eブル定義
 */

import {
  mysqlTable,
  serial,
  varchar,
  decimal,
  int,
  bigint,
} from "drizzle-orm/mysql-core";

/**
 * 都道府県マスタチE�Eブル (T_prefectures)
 *
 * @description 日本の都道府県惁E��を管琁E
 */
export const prefectures = mysqlTable("T_prefectures", {
  /** 都道府県ID - serial().notNull().primaryKey() */
  prefectureID: bigint("C_prefecture_id", { mode: "number", unsigned: true })
    .autoincrement()
    .notNull()
    .primaryKey(),
  /** 都道府県吁E- varchar(255).notNull() */
  name: varchar("C_prefecture_name", { length: 255 }).notNull(),
});

/**
 * カチE��リーマスタチE�Eブル (T_categories)
 *
 * @description 啁E��のカチE��リー惁E��を管琁E
 */
export const categories = mysqlTable("T_categories", {
  /** カチE��リーID - serial().notNull().primaryKey() */
  categoryID: bigint("C_category_id", { mode: "number", unsigned: true })
    .notNull()
    .primaryKey()
    .autoincrement(),
  /** カチE��リー吁E- varchar(255).notNull().unique() */
  categoryName: varchar("C_category_name", { length: 255 }).notNull().unique(),
});

/**
 * サイズマスタチE�Eブル (T_sizes)
 *
 * @description 啁E��のサイズ惁E��(縦・横・奥衁Eを管琁E
 */
export const size = mysqlTable("T_sizes", {
  /** サイズID - serial().notNull().primaryKey() */
  sizeID: bigint("C_size_id", { mode: "number", unsigned: true })
    .notNull()
    .primaryKey()
    .autoincrement(),
  /** 高さ - decimal(5, 2) */
  height: decimal("C_height", { precision: 5, scale: 2 }),
  /** 幁E- decimal(5, 2) */
  width: decimal("C_width", { precision: 5, scale: 2 }),
  /** 奥衁E- decimal(5, 2) */
  depth: decimal("C_depth", { precision: 5, scale: 2 }),
});

/**
 * 素材�EスタチE�Eブル (T_materials)
 *
 * @description 啁E��の素材情報を管琁E
 */
export const material = mysqlTable("T_materials", {
  /** 素材ID - serial().notNull().primaryKey() */
  materialID: bigint("C_material_id", { mode: "number", unsigned: true })
    .notNull()
    .primaryKey()
    .autoincrement(),
  /** 素材名 - varchar(255).notNull().unique() */
  materialName: varchar("C_material_name", { length: 255 }).notNull().unique(),
  /** 詳細説昁E- varchar(255).notNull().unique() */
  detail: varchar("C_detail", { length: 255 }).notNull().unique(),
});

/**
 * 支払い方法�EスタチE�Eブル (T_payment_methods)
 *
 * @description 利用可能な支払い方法�E種類を管琁E
 */
export const paymentMethods = mysqlTable("T_payment_methods", {
  /** 支払い方法ID - serial().notNull() */
  paymentID: bigint("C_payment_method_id", { mode: "number", unsigned: true })
    .notNull()
    .autoincrement(),
  /** 支払い方法名 - varchar(255).notNull().unique() */
  paymentName: varchar("C_method_name", { length: 255 }).notNull().unique(),
});

/**
 * 配送スチE�EタスマスタチE�Eブル (T_delivery_statuses)
 *
 * @description 配送�EスチE�Eタス惁E��を管琁E
 */
export const deliveryStatus = mysqlTable("T_delivery_statuses", {
  /** 配送スチE�EタスID - serial().notNull().primaryKey() */
  deliveryStatusID: bigint("C_delivery_status_id", {
    mode: "number",
    unsigned: true,
  })
    .autoincrement()
    .notNull()

    .primaryKey(),
  /** スチE�Eタス吁E- varchar(255).notNull().unique() */
  status: varchar("C_status", { length: 255 }).notNull().unique(),
});

/**
 * 配送業老E�EスタチE�Eブル (T_delivery_companies)
 *
 * @description 配送業老E�E惁E��を管琁E
 */
export const deliveryCompanies = mysqlTable("T_delivery_companies", {
  /** 配送業老ED - serial().notNull().primaryKey() */
  deliveryCompanyID: bigint("C_delivery_company_id", {
    mode: "number",
    unsigned: true,
  })
    .autoincrement()
    .notNull()

    .primaryKey(),
  /** 業老E�� - varchar(255).notNull().unique() */
  company: varchar("C_company_name", { length: 255 }).notNull().unique(),
});
