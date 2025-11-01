import "server-only";
/**
 * @fileoverview データベース型定義
 */

import {
  users,
  products,
  productDetails,
  material,
  size,
  categories,
  delivery,
  sales,
} from "./_schema";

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
