CREATE TABLE `T_categories` (
	`C_category_id` serial AUTO_INCREMENT NOT NULL,
	`C_category_name` varchar(255) NOT NULL,
	CONSTRAINT `T_categories_C_category_id` PRIMARY KEY(`C_category_id`),
	CONSTRAINT `T_categories_C_category_name_unique` UNIQUE(`C_category_name`)
);
--> statement-breakpoint
CREATE TABLE `T_deliveries` (
	`C_delivery_id` serial AUTO_INCREMENT NOT NULL,
	`C_delivery_company_id` int NOT NULL,
	`C_delivery_status_id` int NOT NULL,
	`C_destination_address` varchar(255) NOT NULL,
	`C_tracking_number` varchar(255) NOT NULL,
	`C_delivery_date` date NOT NULL,
	CONSTRAINT `T_deliveries_C_delivery_id` PRIMARY KEY(`C_delivery_id`)
);
--> statement-breakpoint
CREATE TABLE `T_delivery_companies` (
	`C_delivery_company_id` serial AUTO_INCREMENT NOT NULL,
	`C_company_name` varchar(255) NOT NULL,
	CONSTRAINT `T_delivery_companies_C_delivery_company_id` PRIMARY KEY(`C_delivery_company_id`),
	CONSTRAINT `T_delivery_companies_C_company_name_unique` UNIQUE(`C_company_name`)
);
--> statement-breakpoint
CREATE TABLE `T_delivery_statuses` (
	`C_delivery_status_id` serial AUTO_INCREMENT NOT NULL,
	`C_status` varchar(255) NOT NULL,
	CONSTRAINT `T_delivery_statuses_C_delivery_status_id` PRIMARY KEY(`C_delivery_status_id`),
	CONSTRAINT `T_delivery_statuses_C_status_unique` UNIQUE(`C_status`)
);
--> statement-breakpoint
CREATE TABLE `T_favorites` (
	`C_favorite_id` serial AUTO_INCREMENT NOT NULL,
	`C_product_detail_id` int NOT NULL,
	`C_user_id` int NOT NULL,
	CONSTRAINT `T_favorites_C_favorite_id` PRIMARY KEY(`C_favorite_id`)
);
--> statement-breakpoint
CREATE TABLE `T_follows` (
	`C_follow_id` int
);
--> statement-breakpoint
CREATE TABLE `T_materials` (
	`C_material_id` serial AUTO_INCREMENT NOT NULL,
	`C_material_name` varchar(255) NOT NULL,
	`C_detail` varchar(255) NOT NULL,
	CONSTRAINT `T_materials_C_material_id` PRIMARY KEY(`C_material_id`),
	CONSTRAINT `T_materials_C_material_name_unique` UNIQUE(`C_material_name`),
	CONSTRAINT `T_materials_C_detail_unique` UNIQUE(`C_detail`)
);
--> statement-breakpoint
CREATE TABLE `T_items` (
	`C_item_id` serial AUTO_INCREMENT NOT NULL,
	`C_size_id` int NOT NULL,
	`C_material_id` int NOT NULL,
	`C_stock` int NOT NULL,
	CONSTRAINT `T_items_C_item_id` PRIMARY KEY(`C_item_id`)
);
--> statement-breakpoint
CREATE TABLE `T_payments` (
	`C_payment_id` serial AUTO_INCREMENT NOT NULL,
	`C_user_id` int,
	`C_payment_method_id` int,
	CONSTRAINT `T_payments_C_payment_id` PRIMARY KEY(`C_payment_id`)
);
--> statement-breakpoint
CREATE TABLE `T_payment_methods` (
	`C_payment_method_id` serial AUTO_INCREMENT NOT NULL,
	`C_method_name` varchar(255) NOT NULL,
	CONSTRAINT `T_payment_methods_C_method_name_unique` UNIQUE(`C_method_name`)
);
--> statement-breakpoint
CREATE TABLE `T_prefectures` (
	`C_prefecture_id` serial AUTO_INCREMENT NOT NULL,
	`C_prefecture_name` varchar(255) NOT NULL,
	CONSTRAINT `T_prefectures_C_prefecture_id` PRIMARY KEY(`C_prefecture_id`)
);
--> statement-breakpoint
CREATE TABLE `T_product_details` (
	`_product_detail_id` serial AUTO_INCREMENT NOT NULL,
	`C_product_id` int,
	`value` int NOT NULL,
	`C_object_id` int NOT NULL,
	CONSTRAINT `T_product_details__product_detail_id` PRIMARY KEY(`_product_detail_id`)
);
--> statement-breakpoint
CREATE TABLE `T_products` (
	`C_product_id` serial AUTO_INCREMENT NOT NULL,
	`C_product_name` varchar(255) NOT NULL,
	`C_product_description` varchar(255) NOT NULL,
	`C_creator_id` int,
	`C_listing_date` date NOT NULL,
	`C_category_id` int,
	CONSTRAINT `T_products_C_product_id` PRIMARY KEY(`C_product_id`)
);
--> statement-breakpoint
CREATE TABLE `T_sales` (
	`C_sales_id` serial AUTO_INCREMENT NOT NULL,
	`C_user_id` serial AUTO_INCREMENT NOT NULL,
	`C_sales_date` date NOT NULL,
	`C_delivery_id` int NOT NULL,
	CONSTRAINT `T_sales_C_sales_id` PRIMARY KEY(`C_sales_id`)
);
--> statement-breakpoint
CREATE TABLE `T_sales_details` (
	`C_detail_id` serial AUTO_INCREMENT NOT NULL,
	`C_sales_id` int NOT NULL,
	`C_quantity` int NOT NULL,
	`C_price` int NOT NULL,
	CONSTRAINT `T_sales_details_C_detail_id` PRIMARY KEY(`C_detail_id`)
);
--> statement-breakpoint
CREATE TABLE `T_sizes` (
	`C_size_id` serial AUTO_INCREMENT NOT NULL,
	`C_height` decimal(5,2),
	`C_width` decimal(5,2),
	`C_depth` decimal(5,2),
	CONSTRAINT `T_sizes_C_size_id` PRIMARY KEY(`C_size_id`)
);
--> statement-breakpoint
CREATE TABLE `T_tags` (
	`C_tag_id` serial AUTO_INCREMENT NOT NULL,
	`C_tag` varchar(255) NOT NULL,
	CONSTRAINT `T_tags_C_tag_id` PRIMARY KEY(`C_tag_id`),
	CONSTRAINT `T_tags_C_tag_unique` UNIQUE(`C_tag`)
);
--> statement-breakpoint
CREATE TABLE `T_users` (
	`C_user_id` serial AUTO_INCREMENT NOT NULL,
	`C_full_name` varchar(255),
	`C_nickname` varchar(255) NOT NULL,
	`C_email` varchar(255) NOT NULL,
	`C_password` varchar(255) NOT NULL,
	`C_birth_date` date,
	`C_phone_number` varchar(20),
	`C_introduction` varchar(255),
	`C_prefecture_id` int,
	CONSTRAINT `T_users_C_user_id` PRIMARY KEY(`C_user_id`),
	CONSTRAINT `T_users_C_nickname_unique` UNIQUE(`C_nickname`),
	CONSTRAINT `T_users_C_email_unique` UNIQUE(`C_email`)
);
--> statement-breakpoint
ALTER TABLE `T_deliveries` ADD CONSTRAINT `T_deliveries_C_delivery_company_id_T_delivery_companies_C_delivery_company_id_fk` FOREIGN KEY (`C_delivery_company_id`) REFERENCES `T_delivery_companies`(`C_delivery_company_id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `T_deliveries` ADD CONSTRAINT `T_deliveries_C_delivery_status_id_T_delivery_statuses_C_delivery_status_id_fk` FOREIGN KEY (`C_delivery_status_id`) REFERENCES `T_delivery_statuses`(`C_delivery_status_id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `T_favorites` ADD CONSTRAINT `T_favorites_C_product_detail_id_T_product_details__product_detail_id_fk` FOREIGN KEY (`C_product_detail_id`) REFERENCES `T_product_details`(`_product_detail_id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `T_favorites` ADD CONSTRAINT `T_favorites_C_user_id_T_users_C_user_id_fk` FOREIGN KEY (`C_user_id`) REFERENCES `T_users`(`C_user_id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `T_follows` ADD CONSTRAINT `T_follows_C_follow_id_T_users_C_user_id_fk` FOREIGN KEY (`C_follow_id`) REFERENCES `T_users`(`C_user_id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `T_items` ADD CONSTRAINT `T_items_C_size_id_T_sizes_C_size_id_fk` FOREIGN KEY (`C_size_id`) REFERENCES `T_sizes`(`C_size_id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `T_items` ADD CONSTRAINT `T_items_C_material_id_T_materials_C_material_id_fk` FOREIGN KEY (`C_material_id`) REFERENCES `T_materials`(`C_material_id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `T_payments` ADD CONSTRAINT `T_payments_C_user_id_T_users_C_user_id_fk` FOREIGN KEY (`C_user_id`) REFERENCES `T_users`(`C_user_id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `T_payments` ADD CONSTRAINT `T_payments_C_payment_method_id_T_payment_methods_C_payment_method_id_fk` FOREIGN KEY (`C_payment_method_id`) REFERENCES `T_payment_methods`(`C_payment_method_id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `T_product_details` ADD CONSTRAINT `T_product_details_C_product_id_T_products_C_product_id_fk` FOREIGN KEY (`C_product_id`) REFERENCES `T_products`(`C_product_id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `T_product_details` ADD CONSTRAINT `T_product_details_C_object_id_T_items_C_item_id_fk` FOREIGN KEY (`C_object_id`) REFERENCES `T_items`(`C_item_id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `T_products` ADD CONSTRAINT `T_products_C_creator_id_T_users_C_user_id_fk` FOREIGN KEY (`C_creator_id`) REFERENCES `T_users`(`C_user_id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `T_products` ADD CONSTRAINT `T_products_C_category_id_T_categories_C_category_id_fk` FOREIGN KEY (`C_category_id`) REFERENCES `T_categories`(`C_category_id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `T_sales` ADD CONSTRAINT `T_sales_C_user_id_T_users_C_user_id_fk` FOREIGN KEY (`C_user_id`) REFERENCES `T_users`(`C_user_id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `T_sales` ADD CONSTRAINT `T_sales_C_delivery_id_T_deliveries_C_delivery_id_fk` FOREIGN KEY (`C_delivery_id`) REFERENCES `T_deliveries`(`C_delivery_id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `T_sales_details` ADD CONSTRAINT `T_sales_details_C_sales_id_T_sales_C_sales_id_fk` FOREIGN KEY (`C_sales_id`) REFERENCES `T_sales`(`C_sales_id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `T_users` ADD CONSTRAINT `T_users_C_prefecture_id_T_prefectures_C_prefecture_id_fk` FOREIGN KEY (`C_prefecture_id`) REFERENCES `T_prefectures`(`C_prefecture_id`) ON DELETE no action ON UPDATE no action;