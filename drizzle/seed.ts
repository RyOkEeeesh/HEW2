import { drizzle } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";
import {
  prefectures,
  categories,
  paymentMethods,
  deliveryStatus,
  deliveryCompanies,
  size,
  material,
  object,
  users,
  products,
  productDetails,
  tags,
  favorite,
  follows,
  payment,
  sales,
  salesDetails,
  delivery,
} from "../src/app/lib/sql/schema";

async function seed() {
  // データベース接続
  const connection = await mysql.createConnection({
    host: "127.0.0.1",
    port: 3307,
    user: "root",
    password: "qqq",
    database: "hew2_db",
  });

  const db = drizzle(connection);

  try {
    console.log("🌱 Seeding database...");

    // 都道府県データ
    console.log("📍 Inserting prefectures...");
    await db
      .insert(prefectures)
      .values([
        { name: "北海道" },
        { name: "青森県" },
        { name: "岩手県" },
        { name: "宮城県" },
        { name: "秋田県" },
        { name: "山形県" },
        { name: "福島県" },
        { name: "茨城県" },
        { name: "栃木県" },
        { name: "群馬県" },
        { name: "埼玉県" },
        { name: "千葉県" },
        { name: "東京都" },
        { name: "神奈川県" },
        { name: "新潟県" },
        { name: "富山県" },
        { name: "石川県" },
        { name: "福井県" },
        { name: "山梨県" },
        { name: "長野県" },
        { name: "岐阜県" },
        { name: "静岡県" },
        { name: "愛知県" },
        { name: "三重県" },
        { name: "滋賀県" },
        { name: "京都府" },
        { name: "大阪府" },
        { name: "兵庫県" },
        { name: "奈良県" },
        { name: "和歌山県" },
        { name: "鳥取県" },
        { name: "島根県" },
        { name: "岡山県" },
        { name: "広島県" },
        { name: "山口県" },
        { name: "徳島県" },
        { name: "香川県" },
        { name: "愛媛県" },
        { name: "高知県" },
        { name: "福岡県" },
        { name: "佐賀県" },
        { name: "長崎県" },
        { name: "熊本県" },
        { name: "大分県" },
        { name: "宮崎県" },
        { name: "鹿児島県" },
        { name: "沖縄県" },
      ]);
    // 配送ステータス
    console.log("🚛 Inserting　deliveryStatus...");
    await db
      .insert(deliveryStatus)
      .values([
        { status: "準備中" },
        { status: "発送済み" },
        { status: "配達中" },
        { status: "配達完了" },
        { status: "返送" },
      ]);
    // カテゴリーデータ
    console.log("📁 Inserting categories...");
    await db.insert(categories).values([
      { categoryID: 1, categoryName: "御当地" },
      { categoryID: 2, categoryName: "東京" },
      { categoryID: 3, categoryName: "制作" },
      { categoryID: 4, categoryName: "キャラクター" },
      { categoryID: 5, categoryName: "動物" },
      { categoryID: 6, categoryName: "その他" },
    ]);

    // 支払い方法データ
    console.log("💳 Inserting payment methods...");
    await db
      .insert(paymentMethods)
      .values([
        { paymentName: "クレジットカード" },
        { paymentName: "銀行振込" },
        { paymentName: "コンビニ払い" },
        { paymentName: "代金引換" },
        { paymentName: "PayPay" },
      ]);
    console.log("🗜️ Inserting materials...");
    await db.insert(material).values([
      { materialID: 1, materialName: "鉄", detail: "重厚感のある鉄です" },
      { materialID: 2, materialName: "アルミ", detail: "比較的軽いです" },
      { materialID: 3, materialName: "銅", detail: "熱が伝わりやすいです" },
      { materialID: 4, materialName: "プラスチック", detail: "軽いです" },
    ]);
    console.log("🛍️ Inserting sizes");
    await db.insert(size).values([
      { sizeID: 1, height: "50", width: "50", depth: "10" },
      { sizeID: 2, height: "20", width: "50", depth: "10" },
    ]);
    console.log("🗳️ Inserting object...");
    await db.insert(object).values([
      { sizeID: 1, materialID: 1, stock: 100 },
      { sizeID: 2, materialID: 1, stock: 120 },
    ]);
    console.log("🕵️ Inserting users ...");
    await db.insert(users).values([
      {
        id: 1,
        name: "てすと１",
        nickName: "テスト1ニックネーム",
        email: "test@test.jp",
        password: "te1",
        introduction: "テスト1の紹介文です",
      },
      {
        id: 2,
        name: "てすと２",
        nickName: "テスト2ニックネーム",
        email: "test2@test.jp",
        password: "te2",
        introduction: "テスト2の紹介文です",
      },
      {
        id: 3,
        name: "てすと３",
        nickName: "テスト2ニックネーム",
        email: "test@test.jp",
        password: "te2",
        introduction: "テスト2の紹介文です",
      },
    ]);
    console.log("🏬 Inserting products");
    await db.insert(products).values([
      {
        productID: 1,
        productName: "犬マンホール",
        product_description: "かわいい犬の模様のマンホールです",
        listingDate: new Date(),
        creatorID: 1,
      },
      {
        productID: 2,
        productName: "猫マンホール",
        product_description: "かわいい猫の模様のマンホールです",
        listingDate: new Date(),
        creatorID: 1,
      },
      {
        productID: 3,
        productName: "キャラクターマンホール",
        product_description: "かわいいキャラクターの模様のマンホールです",
        listingDate: new Date(),
        creatorID: 3,
      },
    ]);
    console.log("📎 Inserting tags...");
    await db.insert(tags).values([
      { categorieID: 5, productID: 1 }, // 犬マンホール → 動物
      { categorieID: 5, productID: 2 }, // 猫マンホール → 動物
      { categorieID: 4, productID: 3 }, // キャラクターマンホール → キャラクター
      { categorieID: 1, productID: 1 }, // 犬マンホール → 御当地
    ]);

    console.log("📦 Inserting product details...");
    await db.insert(productDetails).values([
      { productID: 1, value: 15000, object: 1 }, // 犬マンホール - 鉄・サイズ1
      { productID: 2, value: 18000, object: 2 }, // 猫マンホール - 鉄・サイズ2
      { productID: 3, value: 25000, object: 1 }, // キャラクター - 鉄・サイズ1
    ]);

    console.log("❤️ Inserting favorites...");
    await db.insert(favorite).values([
      { productID: 1, userID: 2 }, // ユーザー2が商品詳細1をお気に入り
      { productID: 2, userID: 2 }, // ユーザー2が商品詳細2をお気に入り
      { productID: 1, userID: 3 }, // ユーザー3が商品詳細1をお気に入り
    ]);

    console.log("👥 Inserting follows...");
    await db.insert(follows).values([
      { followUserID: 2, user: 1 }, // ユーザー2がユーザー1をフォロー
      { followUserID: 3, user: 1 }, // ユーザー3がユーザー1をフォロー
      { followUserID: 1, user: 2 }, // ユーザー1がユーザー2をフォロー
    ]);

    console.log("🏢 Inserting delivery companies...");
    await db
      .insert(deliveryCompanies)
      .values([
        { company: "ヤマト運輸" },
        { company: "佐川急便" },
        { company: "日本郵便" },
        { company: "西濃運輸" },
      ]);

    console.log("💰 Inserting payment info...");
    await db.insert(payment).values([
      { userID: 1, paymentMethodID: 1 }, // ユーザー1 - クレジットカード
      { userID: 2, paymentMethodID: 5 }, // ユーザー2 - PayPay
      { userID: 3, paymentMethodID: 3 }, // ユーザー3 - コンビニ払い
    ]);

    console.log("🚚 Inserting deliveries...");
    await db.insert(delivery).values([
      {
        deliveryCompanyID: 1,
        deliveryStatusID: 4,
        destinationAddress: "東京都渋谷区1-2-3",
        trackingNumber: "1234-5678-9012",
        deliveryDate: new Date("2025-01-15"),
      },
      {
        deliveryCompanyID: 2,
        deliveryStatusID: 2,
        destinationAddress: "大阪府大阪市北区4-5-6",
        trackingNumber: "9876-5432-1098",
        deliveryDate: new Date("2025-01-20"),
      },
      {
        deliveryCompanyID: 3,
        deliveryStatusID: 3,
        destinationAddress: "福岡県福岡市博多区7-8-9",
        trackingNumber: "5555-6666-7777",
        deliveryDate: new Date("2025-01-18"),
      },
    ]);

    console.log("💵 Inserting sales...");
    await db.insert(sales).values([
      {
        userID: 2,
        saleDate: new Date("2025-01-10"),
        deliveryID: 1,
      },
      {
        userID: 3,
        saleDate: new Date("2025-01-12"),
        deliveryID: 2,
      },
      {
        userID: 1,
        saleDate: new Date("2025-01-14"),
        deliveryID: 3,
      },
    ]);

    console.log("📊 Inserting sales details...");
    await db.insert(salesDetails).values([
      { salesID: 1, quantity: 1, price: 15000 }, // 売上1 - 犬マンホール x1
      { salesID: 2, quantity: 2, price: 36000 }, // 売上2 - 猫マンホール x2
      { salesID: 3, quantity: 1, price: 25000 }, // 売上3 - キャラクターマンホール x1
    ]);

    console.log("✅ Seeding completed successfully!");
    console.log("\n📈 Summary:");
    console.log("  - 47 prefectures");
    console.log("  - 6 categories");
    console.log("  - 5 payment methods");
    console.log("  - 5 delivery statuses");
    console.log("  - 4 delivery companies");
    console.log("  - 4 materials");
    console.log("  - 2 sizes");
    console.log("  - 2 items (objects)");
    console.log("  - 3 users");
    console.log("  - 3 products");
    console.log("  - 3 product details");
    console.log("  - 4 tags");
    console.log("  - 3 favorites");
    console.log("  - 3 follows");
    console.log("  - 3 payments");
    console.log("  - 3 deliveries");
    console.log("  - 3 sales");
    console.log("  - 3 sales details");
  } catch (error) {
    console.error("❌ Error seeding database:", error);
    throw error;
  } finally {
    await connection.end();
  }
}

seed();
