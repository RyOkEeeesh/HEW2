/**
 * @fileoverview SQLモジュール - メインエクスポート
 */

// スキーマのエクスポート
export * from "./schema";

// 型定義のエクスポート
export * from "./types";

// テーブル一覧のエクスポート
import {
  users,
  products,
  productDetails,
  categories,
  material,
  size,
  prefectures,
  paymentMethods,
  deliveryStatus,
  deliveryCompanies,
  sales,
  delivery,
  favorite,
  follows,
  payment,
  tags,
  object,
  salesDetails,
} from "./schema";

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
