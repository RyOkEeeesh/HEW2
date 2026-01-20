ALTER TABLE "T_products" ALTER COLUMN "C_is_share" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "T_products" ADD COLUMN "C_public_id" uuid PRIMARY KEY DEFAULT uuid_generate_v7() NOT NULL;