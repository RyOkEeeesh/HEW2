CREATE TABLE "T_prefectures" (
	"C_prefecture_id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "T_prefectures_C_prefecture_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"C_prefecture_name" varchar(255) NOT NULL,
	CONSTRAINT "T_prefectures_C_prefecture_name_unique" UNIQUE("C_prefecture_name")
);
--> statement-breakpoint
CREATE TABLE "T_users" (
	"C_user_id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "T_users_C_user_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"C_full_name" varchar(255),
	"C_nickname" varchar(255) NOT NULL,
	"C_email" varchar(255) NOT NULL,
	"C_password" varchar(255) NOT NULL,
	"C_birth_date" date,
	"C_phone_number" varchar(20),
	"C_introduction" varchar(255),
	"C_like_delivery_company" integer,
	"C_prefecture_id" integer,
	"C_avator" varchar(255) DEFAULT 'default/userIcon1.png',
	CONSTRAINT "T_users_C_nickname_unique" UNIQUE("C_nickname"),
	CONSTRAINT "T_users_C_email_unique" UNIQUE("C_email")
);
--> statement-breakpoint
CREATE TABLE "T_follows" (
	"C_follow_id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "T_follows_C_follow_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"C_user_id" integer NOT NULL,
	"C_following_id" integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE "T_product_details" (
	"C_product_detail_id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "T_product_details_C_product_detail_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"C_product_id" integer NOT NULL,
	"C_object_id" integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE "T_products" (
	"C_product_id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "T_products_C_product_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"C_product_name" varchar(255) NOT NULL,
	"C_product_description" varchar(255) NOT NULL,
	"C_creator_id" integer NOT NULL,
	"C_listing_date" date NOT NULL,
	"C_amount" integer,
	"C_is_share" boolean NOT NULL,
	"C_image_count" integer,
	"C_public_id" uuid DEFAULT gen_random_uuid() NOT NULL,
	CONSTRAINT "T_products_C_product_name_unique" UNIQUE("C_product_name"),
	CONSTRAINT "T_products_C_public_id_unique" UNIQUE("C_public_id")
);
--> statement-breakpoint
CREATE TABLE "T_categories" (
	"C_categories_id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "T_categories_C_categories_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"C_categories_name" varchar(255) NOT NULL,
	CONSTRAINT "T_categories_C_categories_name_unique" UNIQUE("C_categories_name")
);
--> statement-breakpoint
CREATE TABLE "T_tags" (
	"C_tag_id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "T_tags_C_tag_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"C_categorie_id" integer NOT NULL,
	"C_product_id" integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE "T_material" (
	"C_material_id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "T_material_C_material_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"C_name" varchar(255) NOT NULL,
	CONSTRAINT "T_material_C_name_unique" UNIQUE("C_name")
);
--> statement-breakpoint
CREATE TABLE "T_items" (
	"C_item_id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "T_items_C_item_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"C_item_amount" integer NOT NULL,
	"C_size_id" integer NOT NULL,
	"C_material_id" integer NOT NULL,
	"C_stock" integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE "T_size" (
	"C_size_id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "T_size_C_size_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"C_width" numeric(5, 2) NOT NULL,
	"C_height" numeric(5, 2) NOT NULL,
	"C_depth" numeric(5, 2) NOT NULL
);
--> statement-breakpoint
CREATE TABLE "T_favorites" (
	"C_favorite_id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "T_favorites_C_favorite_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"C_product_id" integer NOT NULL,
	"C_user_id" integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE "T_payments" (
	"C_payment_id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "T_payments_C_payment_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"C_user_id" integer,
	"C_payment_method_id" integer
);
--> statement-breakpoint
CREATE TABLE "T_payment_methods" (
	"C_payment_method_id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "T_payment_methods_C_payment_method_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"C_method_name" varchar(255) NOT NULL,
	CONSTRAINT "T_payment_methods_C_method_name_unique" UNIQUE("C_method_name")
);
--> statement-breakpoint
CREATE TABLE "T_sales" (
	"C_sales_id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "T_sales_C_sales_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"C_user_id" integer NOT NULL,
	"C_sales_date" date NOT NULL,
	"C_cart" boolean
);
--> statement-breakpoint
CREATE TABLE "T_sales_details" (
	"C_detail_id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "T_sales_details_C_detail_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"C_sales_id" integer NOT NULL,
	"C_quantity" integer NOT NULL,
	"C_price" integer NOT NULL,
	"C_product_detail_id" integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE "T_delivery" (
	"C_delivery_id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"C_sales_id" integer NOT NULL,
	"C_delivery_company_id" integer NOT NULL,
	"C_delivery_status_id" integer NOT NULL,
	"C_destination_address" varchar(255) NOT NULL,
	"C_delivery_name" varchar(255) NOT NULL,
	"C_delivery_post_number" varchar(6) NOT NULL,
	"C_delivary_phone_number" varchar(11) NOT NULL,
	"C_tracking_number" varchar(255),
	"C_delivery_date" date,
	CONSTRAINT "T_delivery_C_sales_id_unique" UNIQUE("C_sales_id")
);
--> statement-breakpoint
CREATE TABLE "T_delivery_company" (
	"C_company_id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "T_delivery_company_C_company_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"C_company_name" varchar(255),
	"C_value" integer
);
--> statement-breakpoint
CREATE TABLE "T_delivery_status" (
	"C_status_id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "T_delivery_status_C_status_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"C_status" varchar(255) NOT NULL,
	CONSTRAINT "T_delivery_status_C_status_unique" UNIQUE("C_status")
);
--> statement-breakpoint
ALTER TABLE "T_users" ADD CONSTRAINT "T_users_C_prefecture_id_T_prefectures_C_prefecture_id_fk" FOREIGN KEY ("C_prefecture_id") REFERENCES "public"."T_prefectures"("C_prefecture_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "T_follows" ADD CONSTRAINT "T_follows_C_user_id_T_users_C_user_id_fk" FOREIGN KEY ("C_user_id") REFERENCES "public"."T_users"("C_user_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "T_follows" ADD CONSTRAINT "T_follows_C_following_id_T_users_C_user_id_fk" FOREIGN KEY ("C_following_id") REFERENCES "public"."T_users"("C_user_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "T_product_details" ADD CONSTRAINT "T_product_details_C_product_id_T_products_C_product_id_fk" FOREIGN KEY ("C_product_id") REFERENCES "public"."T_products"("C_product_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "T_product_details" ADD CONSTRAINT "T_product_details_C_object_id_T_items_C_item_id_fk" FOREIGN KEY ("C_object_id") REFERENCES "public"."T_items"("C_item_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "T_products" ADD CONSTRAINT "T_products_C_creator_id_T_users_C_user_id_fk" FOREIGN KEY ("C_creator_id") REFERENCES "public"."T_users"("C_user_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "T_tags" ADD CONSTRAINT "T_tags_C_categorie_id_T_categories_C_categories_id_fk" FOREIGN KEY ("C_categorie_id") REFERENCES "public"."T_categories"("C_categories_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "T_tags" ADD CONSTRAINT "T_tags_C_product_id_T_products_C_product_id_fk" FOREIGN KEY ("C_product_id") REFERENCES "public"."T_products"("C_product_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "T_items" ADD CONSTRAINT "T_items_C_size_id_T_size_C_size_id_fk" FOREIGN KEY ("C_size_id") REFERENCES "public"."T_size"("C_size_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "T_items" ADD CONSTRAINT "T_items_C_material_id_T_material_C_material_id_fk" FOREIGN KEY ("C_material_id") REFERENCES "public"."T_material"("C_material_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "T_favorites" ADD CONSTRAINT "T_favorites_C_product_id_T_products_C_product_id_fk" FOREIGN KEY ("C_product_id") REFERENCES "public"."T_products"("C_product_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "T_favorites" ADD CONSTRAINT "T_favorites_C_user_id_T_users_C_user_id_fk" FOREIGN KEY ("C_user_id") REFERENCES "public"."T_users"("C_user_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "T_payments" ADD CONSTRAINT "T_payments_C_user_id_T_users_C_user_id_fk" FOREIGN KEY ("C_user_id") REFERENCES "public"."T_users"("C_user_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "T_payments" ADD CONSTRAINT "T_payments_C_payment_method_id_T_payment_methods_C_payment_method_id_fk" FOREIGN KEY ("C_payment_method_id") REFERENCES "public"."T_payment_methods"("C_payment_method_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "T_sales" ADD CONSTRAINT "T_sales_C_user_id_T_users_C_user_id_fk" FOREIGN KEY ("C_user_id") REFERENCES "public"."T_users"("C_user_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "T_sales_details" ADD CONSTRAINT "T_sales_details_C_sales_id_T_sales_C_sales_id_fk" FOREIGN KEY ("C_sales_id") REFERENCES "public"."T_sales"("C_sales_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "T_sales_details" ADD CONSTRAINT "T_sales_details_C_product_detail_id_T_product_details_C_product_detail_id_fk" FOREIGN KEY ("C_product_detail_id") REFERENCES "public"."T_product_details"("C_product_detail_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "T_delivery" ADD CONSTRAINT "T_delivery_C_sales_id_T_sales_C_sales_id_fk" FOREIGN KEY ("C_sales_id") REFERENCES "public"."T_sales"("C_sales_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "T_delivery" ADD CONSTRAINT "T_delivery_C_delivery_company_id_T_delivery_company_C_company_id_fk" FOREIGN KEY ("C_delivery_company_id") REFERENCES "public"."T_delivery_company"("C_company_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "T_delivery" ADD CONSTRAINT "T_delivery_C_delivery_status_id_T_delivery_status_C_status_id_fk" FOREIGN KEY ("C_delivery_status_id") REFERENCES "public"."T_delivery_status"("C_status_id") ON DELETE no action ON UPDATE no action;