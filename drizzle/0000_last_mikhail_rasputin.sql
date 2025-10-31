CREATE TABLE
	`T_users` (
		`C_user_id` bigint unsigned AUTO_INCREMENT NOT NULL,
		`C_full_name` varchar(255),
		`C_nickname` varchar(255) NOT NULL,
		`C_email` varchar(255) NOT NULL,
		`C_password` varchar(255) NOT NULL,
		`C_birth_date` date,
		`C_phone_number` varchar(20),
		`C_introduction` varchar(255),
		`C_prefecture_id` int,
		CONSTRAINT `T_users_C_user_id` PRIMARY KEY (`C_user_id`),
		CONSTRAINT `T_users_C_nickname_unique` UNIQUE (`C_nickname`),
		CONSTRAINT `T_users_C_email_unique` UNIQUE (`C_email`)
	);

--> statement-breakpoint
CREATE TABLE
	`T_follows` (`C_follow_id` int);

--> statement-breakpoint
CREATE TABLE
	`T_product_details` (
		`_product_detail_id` bigint unsigned AUTO_INCREMENT NOT NULL,
		`C_product_id` int,
		`value` int NOT NULL,
		`C_object_id` int NOT NULL,
		CONSTRAINT `T_product_details__product_detail_id` PRIMARY KEY (`_product_detail_id`)
	);

--> statement-breakpoint
CREATE TABLE
	`T_products` (
		`C_product_id` bigint unsigned AUTO_INCREMENT NOT NULL,
		`C_product_name` varchar(255) NOT NULL,
		`C_product_description` varchar(255) NOT NULL,
		`C_creator_id` int,
		`C_listing_date` date NOT NULL,
		`C_category_id` int,
		CONSTRAINT `T_products_C_product_id` PRIMARY KEY (`C_product_id`)
	);

--> statement-breakpoint
CREATE TABLE
	`T_tags` (
		`C_tag_id` bigint unsigned AUTO_INCREMENT NOT NULL,
		`C_categorie_id` int NOT NULL,
		`C_product_id` int NOT NULL,
		CONSTRAINT `T_tags_C_tag_id` PRIMARY KEY (`C_tag_id`)
	);

--> statement-breakpoint
CREATE TABLE
	`T_items` (
		`C_item_id` bigint unsigned AUTO_INCREMENT NOT NULL,
		`C_size_id` int NOT NULL,
		`C_material_id` int NOT NULL,
		`C_stock` int NOT NULL,
		CONSTRAINT `T_items_C_item_id` PRIMARY KEY (`C_item_id`)
	);

--> statement-breakpoint
CREATE TABLE
	`T_favorites` (
		`C_favorite_id` bigint unsigned AUTO_INCREMENT NOT NULL,
		`C_product_detail_id` int NOT NULL,
		`C_user_id` int NOT NULL,
		CONSTRAINT `T_favorites_C_favorite_id` PRIMARY KEY (`C_favorite_id`)
	);

--> statement-breakpoint
CREATE TABLE
	`T_payments` (
		`C_payment_id` bigint unsigned AUTO_INCREMENT NOT NULL,
		`C_user_id` int,
		`C_payment_method_id` int,
		CONSTRAINT `T_payments_C_payment_id` PRIMARY KEY (`C_payment_id`)
	);

--> statement-breakpoint
CREATE TABLE
	`T_sales` (
		`C_sales_id` bigint unsigned AUTO_INCREMENT NOT NULL,
		`C_user_id` bigint unsigned AUTO_INCREMENT NOT NULL,
		`C_sales_date` date NOT NULL,
		`C_delivery_id` int NOT NULL,
		CONSTRAINT `T_sales_C_sales_id` PRIMARY KEY (`C_sales_id`)
	);

--> statement-breakpoint
CREATE TABLE
	`T_sales_details` (
		`C_detail_id` bigint unsigned AUTO_INCREMENT NOT NULL,
		`C_sales_id` int NOT NULL,
		`C_quantity` int NOT NULL,
		`C_price` int NOT NULL,
		CONSTRAINT `T_sales_details_C_detail_id` PRIMARY KEY (`C_detail_id`)
	);

--> statement-breakpoint
CREATE TABLE
	`T_deliveries` (
		`C_delivery_id` bigint unsigned AUTO_INCREMENT NOT NULL,
		`C_delivery_company_id` int NOT NULL,
		`C_delivery_status_id` int NOT NULL,
		`C_destination_address` varchar(255) NOT NULL,
		`C_tracking_number` varchar(255) NOT NULL,
		`C_delivery_date` date NOT NULL,
		CONSTRAINT `T_deliveries_C_delivery_id` PRIMARY KEY (`C_delivery_id`)
	);

--> statement-breakpoint
CREATE TABLE
	`T_categories` (
		`C_category_id` bigint unsigned AUTO_INCREMENT NOT NULL,
		`C_category_name` varchar(255) NOT NULL,
		CONSTRAINT `T_categories_C_category_id` PRIMARY KEY (`C_category_id`),
		CONSTRAINT `T_categories_C_category_name_unique` UNIQUE (`C_category_name`)
	);

--> statement-breakpoint
CREATE TABLE
	`T_delivery_companies` (
		`C_delivery_company_id` bigint unsigned AUTO_INCREMENT NOT NULL,
		`C_company_name` varchar(255) NOT NULL,
		CONSTRAINT `T_delivery_companies_C_delivery_company_id` PRIMARY KEY (`C_delivery_company_id`),
		CONSTRAINT `T_delivery_companies_C_company_name_unique` UNIQUE (`C_company_name`)
	);

--> statement-breakpoint
CREATE TABLE
	`T_delivery_statuses` (
		`C_delivery_status_id` bigint unsigned AUTO_INCREMENT NOT NULL,
		`C_status` varchar(255) NOT NULL,
		CONSTRAINT `T_delivery_statuses_C_delivery_status_id` PRIMARY KEY (`C_delivery_status_id`),
		CONSTRAINT `T_delivery_statuses_C_status_unique` UNIQUE (`C_status`)
	);

--> statement-breakpoint
CREATE TABLE
	`T_materials` (
		`C_material_id` bigint unsigned AUTO_INCREMENT NOT NULL,
		`C_material_name` varchar(255) NOT NULL,
		`C_detail` varchar(255) NOT NULL,
		CONSTRAINT `T_materials_C_material_id` PRIMARY KEY (`C_material_id`),
		CONSTRAINT `T_materials_C_material_name_unique` UNIQUE (`C_material_name`),
		CONSTRAINT `T_materials_C_detail_unique` UNIQUE (`C_detail`)
	);

--> statement-breakpoint
CREATE TABLE
	`T_payment_methods` (
		`C_payment_method_id` bigint unsigned AUTO_INCREMENT NOT NULL,
		`C_method_name` varchar(255) NOT NULL,
		CONSTRAINT `T_payment_methods_C_method_name_unique` UNIQUE (`C_method_name`)
	);

--> statement-breakpoint
CREATE TABLE
	`T_prefectures` (
		`C_prefecture_id` bigint unsigned AUTO_INCREMENT NOT NULL,
		`C_prefecture_name` varchar(255) NOT NULL,
		CONSTRAINT `T_prefectures_C_prefecture_id` PRIMARY KEY (`C_prefecture_id`)
	);

--> statement-breakpoint
CREATE TABLE
	`T_sizes` (
		`C_size_id` bigint unsigned AUTO_INCREMENT NOT NULL,
		`C_height` decimal(5, 2),
		`C_width` decimal(5, 2),
		`C_depth` decimal(5, 2),
		CONSTRAINT `T_sizes_C_size_id` PRIMARY KEY (`C_size_id`)
	);

--> statement-breakpoint
ALTER TABLE `T_users` ADD CONSTRAINT `T_users_C_prefecture_id_T_prefectures_C_prefecture_id_fk` FOREIGN KEY (`C_prefecture_id`) REFERENCES `T_prefectures` (`C_prefecture_id`) ON DELETE no action ON UPDATE no action;

--> statement-breakpoint
ALTER TABLE `T_follows` ADD CONSTRAINT `T_follows_C_follow_id_T_users_C_user_id_fk` FOREIGN KEY (`C_follow_id`) REFERENCES `T_users` (`C_user_id`) ON DELETE no action ON UPDATE no action;

--> statement-breakpoint
ALTER TABLE `T_product_details` ADD CONSTRAINT `T_product_details_C_product_id_T_products_C_product_id_fk` FOREIGN KEY (`C_product_id`) REFERENCES `T_products` (`C_product_id`) ON DELETE no action ON UPDATE no action;

--> statement-breakpoint
ALTER TABLE `T_products` ADD CONSTRAINT `T_products_C_creator_id_T_users_C_user_id_fk` FOREIGN KEY (`C_creator_id`) REFERENCES `T_users` (`C_user_id`) ON DELETE no action ON UPDATE no action;

--> statement-breakpoint
ALTER TABLE `T_tags` ADD CONSTRAINT `T_tags_C_categorie_id_T_categories_C_category_id_fk` FOREIGN KEY (`C_categorie_id`) REFERENCES `T_categories` (`C_category_id`) ON DELETE no action ON UPDATE no action;

--> statement-breakpoint
ALTER TABLE `T_tags` ADD CONSTRAINT `T_tags_C_product_id_T_products_C_product_id_fk` FOREIGN KEY (`C_product_id`) REFERENCES `T_products` (`C_product_id`) ON DELETE no action ON UPDATE no action;

--> statement-breakpoint
ALTER TABLE `T_items` ADD CONSTRAINT `T_items_C_size_id_T_sizes_C_size_id_fk` FOREIGN KEY (`C_size_id`) REFERENCES `T_sizes` (`C_size_id`) ON DELETE no action ON UPDATE no action;

--> statement-breakpoint
ALTER TABLE `T_items` ADD CONSTRAINT `T_items_C_material_id_T_materials_C_material_id_fk` FOREIGN KEY (`C_material_id`) REFERENCES `T_materials` (`C_material_id`) ON DELETE no action ON UPDATE no action;

--> statement-breakpoint
ALTER TABLE `T_favorites` ADD CONSTRAINT `T_favorites_C_product_detail_id_T_product_details__product_detail_id_fk` FOREIGN KEY (`C_product_detail_id`) REFERENCES `T_product_details` (`_product_detail_id`) ON DELETE no action ON UPDATE no action;

--> statement-breakpoint
ALTER TABLE `T_favorites` ADD CONSTRAINT `T_favorites_C_user_id_T_users_C_user_id_fk` FOREIGN KEY (`C_user_id`) REFERENCES `T_users` (`C_user_id`) ON DELETE no action ON UPDATE no action;

--> statement-breakpoint
ALTER TABLE `T_payments` ADD CONSTRAINT `T_payments_C_user_id_T_users_C_user_id_fk` FOREIGN KEY (`C_user_id`) REFERENCES `T_users` (`C_user_id`) ON DELETE no action ON UPDATE no action;

--> statement-breakpoint
ALTER TABLE `T_payments` ADD CONSTRAINT `T_payments_C_payment_method_id_T_payment_methods_C_payment_method_id_fk` FOREIGN KEY (`C_payment_method_id`) REFERENCES `T_payment_methods` (`C_payment_method_id`) ON DELETE no action ON UPDATE no action;

--> statement-breakpoint
ALTER TABLE `T_sales` ADD CONSTRAINT `T_sales_C_user_id_T_users_C_user_id_fk` FOREIGN KEY (`C_user_id`) REFERENCES `T_users` (`C_user_id`) ON DELETE no action ON UPDATE no action;

--> statement-breakpoint
ALTER TABLE `T_sales_details` ADD CONSTRAINT `T_sales_details_C_sales_id_T_sales_C_sales_id_fk` FOREIGN KEY (`C_sales_id`) REFERENCES `T_sales` (`C_sales_id`) ON DELETE no action ON UPDATE no action;

--> statement-breakpoint
ALTER TABLE `T_deliveries` ADD CONSTRAINT `T_deliveries_C_delivery_company_id_T_delivery_companies_C_delivery_company_id_fk` FOREIGN KEY (`C_delivery_company_id`) REFERENCES `T_delivery_companies` (`C_delivery_company_id`) ON DELETE no action ON UPDATE no action;

--> statement-breakpoint
ALTER TABLE `T_deliveries` ADD CONSTRAINT `T_deliveries_C_delivery_status_id_T_delivery_statuses_C_delivery_status_id_fk` FOREIGN KEY (`C_delivery_status_id`) REFERENCES `T_delivery_statuses` (`C_delivery_status_id`) ON DELETE no action ON UPDATE no action;

-- ============================================
-- Complete Database Migration with Seed Data
-- Generated from drizzle-kit schema + seed.ts
-- ============================================
-- ============================================
-- Table Definitions
-- ============================================
CREATE TABLE
	`T_users` (
		`C_user_id` bigint unsigned AUTO_INCREMENT NOT NULL,
		`C_full_name` varchar(255),
		`C_nickname` varchar(255) NOT NULL,
		`C_email` varchar(255) NOT NULL,
		`C_password` varchar(255) NOT NULL,
		`C_birth_date` date,
		`C_phone_number` varchar(20),
		`C_introduction` varchar(255),
		`C_prefecture_id` int,
		CONSTRAINT `T_users_C_user_id` PRIMARY KEY (`C_user_id`),
		CONSTRAINT `T_users_C_nickname_unique` UNIQUE (`C_nickname`),
		CONSTRAINT `T_users_C_email_unique` UNIQUE (`C_email`)
	);

--> statement-breakpoint
CREATE TABLE
	`T_follows` (`C_follow_id` int);

--> statement-breakpoint
CREATE TABLE
	`T_product_details` (
		`_product_detail_id` bigint unsigned AUTO_INCREMENT NOT NULL,
		`C_product_id` int,
		`value` int NOT NULL,
		`C_object_id` int NOT NULL,
		CONSTRAINT `T_product_details__product_detail_id` PRIMARY KEY (`_product_detail_id`)
	);

--> statement-breakpoint
CREATE TABLE
	`T_products` (
		`C_product_id` bigint unsigned AUTO_INCREMENT NOT NULL,
		`C_product_name` varchar(255) NOT NULL,
		`C_product_description` varchar(255) NOT NULL,
		`C_creator_id` int,
		`C_listing_date` date NOT NULL,
		`C_category_id` int,
		CONSTRAINT `T_products_C_product_id` PRIMARY KEY (`C_product_id`)
	);

--> statement-breakpoint
CREATE TABLE
	`T_tags` (
		`C_tag_id` bigint unsigned AUTO_INCREMENT NOT NULL,
		`C_categorie_id` int NOT NULL,
		`C_product_id` int NOT NULL,
		CONSTRAINT `T_tags_C_tag_id` PRIMARY KEY (`C_tag_id`)
	);

--> statement-breakpoint
CREATE TABLE
	`T_items` (
		`C_item_id` bigint unsigned AUTO_INCREMENT NOT NULL,
		`C_size_id` int NOT NULL,
		`C_material_id` int NOT NULL,
		`C_stock` int NOT NULL,
		CONSTRAINT `T_items_C_item_id` PRIMARY KEY (`C_item_id`)
	);

--> statement-breakpoint
CREATE TABLE
	`T_favorites` (
		`C_favorite_id` bigint unsigned AUTO_INCREMENT NOT NULL,
		`C_product_detail_id` int NOT NULL,
		`C_user_id` int NOT NULL,
		CONSTRAINT `T_favorites_C_favorite_id` PRIMARY KEY (`C_favorite_id`)
	);

--> statement-breakpoint
CREATE TABLE
	`T_payments` (
		`C_payment_id` bigint unsigned AUTO_INCREMENT NOT NULL,
		`C_user_id` int,
		`C_payment_method_id` int,
		CONSTRAINT `T_payments_C_payment_id` PRIMARY KEY (`C_payment_id`)
	);

--> statement-breakpoint
CREATE TABLE
	`T_sales` (
		`C_sales_id` bigint unsigned AUTO_INCREMENT NOT NULL,
		`C_user_id` bigint unsigned AUTO_INCREMENT NOT NULL,
		`C_sales_date` date NOT NULL,
		`C_delivery_id` int NOT NULL,
		CONSTRAINT `T_sales_C_sales_id` PRIMARY KEY (`C_sales_id`)
	);

--> statement-breakpoint
CREATE TABLE
	`T_sales_details` (
		`C_detail_id` bigint unsigned AUTO_INCREMENT NOT NULL,
		`C_sales_id` int NOT NULL,
		`C_quantity` int NOT NULL,
		`C_price` int NOT NULL,
		CONSTRAINT `T_sales_details_C_detail_id` PRIMARY KEY (`C_detail_id`)
	);

--> statement-breakpoint
CREATE TABLE
	`T_deliveries` (
		`C_delivery_id` bigint unsigned AUTO_INCREMENT NOT NULL,
		`C_delivery_company_id` int NOT NULL,
		`C_delivery_status_id` int NOT NULL,
		`C_destination_address` varchar(255) NOT NULL,
		`C_tracking_number` varchar(255) NOT NULL,
		`C_delivery_date` date NOT NULL,
		CONSTRAINT `T_deliveries_C_delivery_id` PRIMARY KEY (`C_delivery_id`)
	);

--> statement-breakpoint
CREATE TABLE
	`T_categories` (
		`C_category_id` bigint unsigned AUTO_INCREMENT NOT NULL,
		`C_category_name` varchar(255) NOT NULL,
		CONSTRAINT `T_categories_C_category_id` PRIMARY KEY (`C_category_id`),
		CONSTRAINT `T_categories_C_category_name_unique` UNIQUE (`C_category_name`)
	);

--> statement-breakpoint
CREATE TABLE
	`T_delivery_companies` (
		`C_delivery_company_id` bigint unsigned AUTO_INCREMENT NOT NULL,
		`C_company_name` varchar(255) NOT NULL,
		CONSTRAINT `T_delivery_companies_C_delivery_company_id` PRIMARY KEY (`C_delivery_company_id`),
		CONSTRAINT `T_delivery_companies_C_company_name_unique` UNIQUE (`C_company_name`)
	);

--> statement-breakpoint
CREATE TABLE
	`T_delivery_statuses` (
		`C_delivery_status_id` bigint unsigned AUTO_INCREMENT NOT NULL,
		`C_status` varchar(255) NOT NULL,
		CONSTRAINT `T_delivery_statuses_C_delivery_status_id` PRIMARY KEY (`C_delivery_status_id`),
		CONSTRAINT `T_delivery_statuses_C_status_unique` UNIQUE (`C_status`)
	);

--> statement-breakpoint
CREATE TABLE
	`T_materials` (
		`C_material_id` bigint unsigned AUTO_INCREMENT NOT NULL,
		`C_material_name` varchar(255) NOT NULL,
		`C_detail` varchar(255) NOT NULL,
		CONSTRAINT `T_materials_C_material_id` PRIMARY KEY (`C_material_id`),
		CONSTRAINT `T_materials_C_material_name_unique` UNIQUE (`C_material_name`),
		CONSTRAINT `T_materials_C_detail_unique` UNIQUE (`C_detail`)
	);

--> statement-breakpoint
CREATE TABLE
	`T_payment_methods` (
		`C_payment_method_id` bigint unsigned AUTO_INCREMENT NOT NULL,
		`C_method_name` varchar(255) NOT NULL,
		CONSTRAINT `T_payment_methods_C_method_name_unique` UNIQUE (`C_method_name`)
	);

--> statement-breakpoint
CREATE TABLE
	`T_prefectures` (
		`C_prefecture_id` bigint unsigned AUTO_INCREMENT NOT NULL,
		`C_prefecture_name` varchar(255) NOT NULL,
		CONSTRAINT `T_prefectures_C_prefecture_id` PRIMARY KEY (`C_prefecture_id`)
	);

--> statement-breakpoint
CREATE TABLE
	`T_sizes` (
		`C_size_id` bigint unsigned AUTO_INCREMENT NOT NULL,
		`C_height` decimal(5, 2),
		`C_width` decimal(5, 2),
		`C_depth` decimal(5, 2),
		CONSTRAINT `T_sizes_C_size_id` PRIMARY KEY (`C_size_id`)
	);

-- ============================================
-- Foreign Key Constraints
-- ============================================
--> statement-breakpoint
ALTER TABLE `T_users` ADD CONSTRAINT `T_users_C_prefecture_id_T_prefectures_C_prefecture_id_fk` FOREIGN KEY (`C_prefecture_id`) REFERENCES `T_prefectures` (`C_prefecture_id`) ON DELETE no action ON UPDATE no action;

--> statement-breakpoint
ALTER TABLE `T_follows` ADD CONSTRAINT `T_follows_C_follow_id_T_users_C_user_id_fk` FOREIGN KEY (`C_follow_id`) REFERENCES `T_users` (`C_user_id`) ON DELETE no action ON UPDATE no action;

--> statement-breakpoint
ALTER TABLE `T_product_details` ADD CONSTRAINT `T_product_details_C_product_id_T_products_C_product_id_fk` FOREIGN KEY (`C_product_id`) REFERENCES `T_products` (`C_product_id`) ON DELETE no action ON UPDATE no action;

--> statement-breakpoint
ALTER TABLE `T_products` ADD CONSTRAINT `T_products_C_creator_id_T_users_C_user_id_fk` FOREIGN KEY (`C_creator_id`) REFERENCES `T_users` (`C_user_id`) ON DELETE no action ON UPDATE no action;

--> statement-breakpoint
ALTER TABLE `T_tags` ADD CONSTRAINT `T_tags_C_categorie_id_T_categories_C_category_id_fk` FOREIGN KEY (`C_categorie_id`) REFERENCES `T_categories` (`C_category_id`) ON DELETE no action ON UPDATE no action;

--> statement-breakpoint
ALTER TABLE `T_tags` ADD CONSTRAINT `T_tags_C_product_id_T_products_C_product_id_fk` FOREIGN KEY (`C_product_id`) REFERENCES `T_products` (`C_product_id`) ON DELETE no action ON UPDATE no action;

--> statement-breakpoint
ALTER TABLE `T_items` ADD CONSTRAINT `T_items_C_size_id_T_sizes_C_size_id_fk` FOREIGN KEY (`C_size_id`) REFERENCES `T_sizes` (`C_size_id`) ON DELETE no action ON UPDATE no action;

--> statement-breakpoint
ALTER TABLE `T_items` ADD CONSTRAINT `T_items_C_material_id_T_materials_C_material_id_fk` FOREIGN KEY (`C_material_id`) REFERENCES `T_materials` (`C_material_id`) ON DELETE no action ON UPDATE no action;

--> statement-breakpoint
ALTER TABLE `T_favorites` ADD CONSTRAINT `T_favorites_C_product_detail_id_T_product_details__product_detail_id_fk` FOREIGN KEY (`C_product_detail_id`) REFERENCES `T_product_details` (`_product_detail_id`) ON DELETE no action ON UPDATE no action;

--> statement-breakpoint
ALTER TABLE `T_favorites` ADD CONSTRAINT `T_favorites_C_user_id_T_users_C_user_id_fk` FOREIGN KEY (`C_user_id`) REFERENCES `T_users` (`C_user_id`) ON DELETE no action ON UPDATE no action;

--> statement-breakpoint
ALTER TABLE `T_payments` ADD CONSTRAINT `T_payments_C_user_id_T_users_C_user_id_fk` FOREIGN KEY (`C_user_id`) REFERENCES `T_users` (`C_user_id`) ON DELETE no action ON UPDATE no action;

--> statement-breakpoint
ALTER TABLE `T_payments` ADD CONSTRAINT `T_payments_C_payment_method_id_T_payment_methods_C_payment_method_id_fk` FOREIGN KEY (`C_payment_method_id`) REFERENCES `T_payment_methods` (`C_payment_method_id`) ON DELETE no action ON UPDATE no action;

--> statement-breakpoint
ALTER TABLE `T_sales` ADD CONSTRAINT `T_sales_C_user_id_T_users_C_user_id_fk` FOREIGN KEY (`C_user_id`) REFERENCES `T_users` (`C_user_id`) ON DELETE no action ON UPDATE no action;

--> statement-breakpoint
ALTER TABLE `T_sales_details` ADD CONSTRAINT `T_sales_details_C_sales_id_T_sales_C_sales_id_fk` FOREIGN KEY (`C_sales_id`) REFERENCES `T_sales` (`C_sales_id`) ON DELETE no action ON UPDATE no action;

--> statement-breakpoint
ALTER TABLE `T_deliveries` ADD CONSTRAINT `T_deliveries_C_delivery_company_id_T_delivery_companies_C_delivery_company_id_fk` FOREIGN KEY (`C_delivery_company_id`) REFERENCES `T_delivery_companies` (`C_delivery_company_id`) ON DELETE no action ON UPDATE no action;

--> statement-breakpoint
ALTER TABLE `T_deliveries` ADD CONSTRAINT `T_deliveries_C_delivery_status_id_T_delivery_statuses_C_delivery_status_id_fk` FOREIGN KEY (`C_delivery_status_id`) REFERENCES `T_delivery_statuses` (`C_delivery_status_id`) ON DELETE no action ON UPDATE no action;

-- ============================================
-- Seed Data - Master Tables
-- ============================================
-- 都道府県データ (47 prefectures)
INSERT INTO
	`T_prefectures` (`C_prefecture_name`)
VALUES
	('北海道'),
	('青森県'),
	('岩手県'),
	('宮城県'),
	('秋田県'),
	('山形県'),
	('福島県'),
	('茨城県'),
	('栃木県'),
	('群馬県'),
	('埼玉県'),
	('千葉県'),
	('東京都'),
	('神奈川県'),
	('新潟県'),
	('富山県'),
	('石川県'),
	('福井県'),
	('山梨県'),
	('長野県'),
	('岐阜県'),
	('静岡県'),
	('愛知県'),
	('三重県'),
	('滋賀県'),
	('京都府'),
	('大阪府'),
	('兵庫県'),
	('奈良県'),
	('和歌山県'),
	('鳥取県'),
	('島根県'),
	('岡山県'),
	('広島県'),
	('山口県'),
	('徳島県'),
	('香川県'),
	('愛媛県'),
	('高知県'),
	('福岡県'),
	('佐賀県'),
	('長崎県'),
	('熊本県'),
	('大分県'),
	('宮崎県'),
	('鹿児島県'),
	('沖縄県');

-- 配送ステータス (5 delivery statuses)
INSERT INTO
	`T_delivery_statuses` (`C_status`)
VALUES
	('準備中'),
	('発送済み'),
	('配達中'),
	('配達完了'),
	('返送');

-- カテゴリーデータ (6 categories)
INSERT INTO
	`T_categories` (`C_category_id`, `C_category_name`)
VALUES
	(1, '御当地'),
	(2, '東京'),
	(3, '制作'),
	(4, 'キャラクター'),
	(5, '動物'),
	(6, 'その他');

-- 支払い方法データ (5 payment methods)
INSERT INTO
	`T_payment_methods` (`C_method_name`)
VALUES
	('クレジットカード'),
	('銀行振込'),
	('コンビニ払い'),
	('代金引換'),
	('PayPay');

-- 素材データ (4 materials)
INSERT INTO
	`T_materials` (`C_material_id`, `C_material_name`, `C_detail`)
VALUES
	(1, '鉄', '重厚感のある鉄です'),
	(2, 'アルミ', '比較的軽いです'),
	(3, '銅', '熱が伝わりやすいです'),
	(4, 'プラスチック', '軽いです');

-- サイズデータ (2 sizes)
INSERT INTO
	`T_sizes` (`C_size_id`, `C_height`, `C_width`, `C_depth`)
VALUES
	(1, 50.00, 50.00, 10.00),
	(2, 20.00, 50.00, 10.00);

-- アイテムデータ (2 items)
INSERT INTO
	`T_items` (`C_size_id`, `C_material_id`, `C_stock`)
VALUES
	(1, 1, 100),
	(2, 1, 120);

-- 配送会社データ (4 delivery companies)
INSERT INTO
	`T_delivery_companies` (`C_company_name`)
VALUES
	('ヤマト運輸'),
	('佐川急便'),
	('日本郵便'),
	('西濃運輸');

-- ============================================
-- Seed Data - Transaction Tables
-- ============================================
-- ユーザーデータ (3 users)
INSERT INTO
	`T_users` (
		`C_user_id`,
		`C_full_name`,
		`C_nickname`,
		`C_email`,
		`C_password`,
		`C_introduction`
	)
VALUES
	(
		1,
		'てすと１',
		'テスト1ニックネーム',
		'test@test.jp',
		'te1',
		'テスト1の紹介文です'
	),
	(
		2,
		'てすと２',
		'テスト2ニックネーム',
		'test2@test.jp',
		'te2',
		'テスト2の紹介文です'
	),
	(
		3,
		'てすと３',
		'テスト3ニックネーム',
		'test3@test.jp',
		'te3',
		'テスト3の紹介文です'
	);

-- 商品データ (3 products)
INSERT INTO
	`T_products` (
		`C_product_id`,
		`C_product_name`,
		`C_product_description`,
		`C_listing_date`,
		`C_creator_id`
	)
VALUES
	(1, '犬マンホール', 'かわいい犬の模様のマンホールです', '2025-10-31', 1),
	(2, '猫マンホール', 'かわいい猫の模様のマンホールです', '2025-10-31', 1),
	(
		3,
		'キャラクターマンホール',
		'かわいいキャラクターの模様のマンホールです',
		'2025-10-31',
		3
	);

-- タグデータ (4 tags)
INSERT INTO
	`T_tags` (`C_categorie_id`, `C_product_id`)
VALUES
	(5, 1), -- 犬マンホール → 動物
	(5, 2), -- 猫マンホール → 動物
	(4, 3), -- キャラクターマンホール → キャラクター
	(1, 1);

-- 犬マンホール → 御当地
-- 商品詳細データ (3 product details)
INSERT INTO
	`T_product_details` (`C_product_id`, `value`, `C_object_id`)
VALUES
	(1, 15000, 1), -- 犬マンホール - 鉄・サイズ1
	(2, 18000, 2), -- 猫マンホール - 鉄・サイズ2
	(3, 25000, 1);

-- キャラクター - 鉄・サイズ1
-- お気に入りデータ (3 favorites)
INSERT INTO
	`T_favorites` (`C_product_detail_id`, `C_user_id`)
VALUES
	(1, 2), -- ユーザー2が商品詳細1をお気に入り
	(2, 2), -- ユーザー2が商品詳細2をお気に入り
	(1, 3);

-- ユーザー3が商品詳細1をお気に入り
-- フォローデータ (3 follows)
INSERT INTO
	`T_follows` (`C_follow_id`)
VALUES
	(1), -- ユーザー2がユーザー1をフォロー (Note: スキーマ要修正)
	(1), -- ユーザー3がユーザー1をフォロー
	(2);

-- ユーザー1がユーザー2をフォロー
-- 支払い情報データ (3 payments)
INSERT INTO
	`T_payments` (`C_user_id`, `C_payment_method_id`)
VALUES
	(1, 1), -- ユーザー1 - クレジットカード
	(2, 5), -- ユーザー2 - PayPay
	(3, 3);

-- ユーザー3 - コンビニ払い
-- 配送データ (3 deliveries)
INSERT INTO
	`T_deliveries` (
		`C_delivery_company_id`,
		`C_delivery_status_id`,
		`C_destination_address`,
		`C_tracking_number`,
		`C_delivery_date`
	)
VALUES
	(
		1,
		4,
		'東京都渋谷区1-2-3',
		'1234-5678-9012',
		'2025-01-15'
	),
	(
		2,
		2,
		'大阪府大阪市北区4-5-6',
		'9876-5432-1098',
		'2025-01-20'
	),
	(
		3,
		3,
		'福岡県福岡市博多区7-8-9',
		'5555-6666-7777',
		'2025-01-18'
	);

-- 売上データ (3 sales)
INSERT INTO
	`T_sales` (`C_user_id`, `C_sales_date`, `C_delivery_id`)
VALUES
	(2, '2025-01-10', 1),
	(3, '2025-01-12', 2),
	(1, '2025-01-14', 3);

-- 売上詳細データ (3 sales details)
INSERT INTO
	`T_sales_details` (`C_sales_id`, `C_quantity`, `C_price`)
VALUES
	(1, 1, 15000), -- 売上1 - 犬マンホール x1
	(2, 2, 36000), -- 売上2 - 猫マンホール x2
	(3, 1, 25000);

-- 売上3 - キャラクターマンホール x1
-- ============================================
-- Migration Complete
-- ============================================
-- Total Tables: 18
-- Total Master Data Records: 71
-- Total Transaction Data Records: 24
-- ============================================