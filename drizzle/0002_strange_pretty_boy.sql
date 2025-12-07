ALTER TABLE "T_users" ADD COLUMN "C_like_delivery_company" integer;--> statement-breakpoint
ALTER TABLE "T_delivery" ADD CONSTRAINT "T_delivery_C_sales_id_unique" UNIQUE("C_sales_id");