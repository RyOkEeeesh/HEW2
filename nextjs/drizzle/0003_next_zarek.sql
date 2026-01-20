/* 
    Unfortunately in current drizzle-kit version we can't automatically get name for primary key.
    We are working on making it available!

    Meanwhile you can:
        1. Check pk name in your database, by running
            SELECT constraint_name FROM information_schema.table_constraints
            WHERE table_schema = 'public'
                AND table_name = 'T_products'
                AND constraint_type = 'PRIMARY KEY';
        2. Uncomment code below and paste pk name manually
        
    Hope to release this update as soon as possible
*/

-- ALTER TABLE "T_products" DROP CONSTRAINT "<constraint_name>";--> statement-breakpoint
ALTER TABLE "T_products" ALTER COLUMN "C_public_id" SET DEFAULT gen_random_uuid();--> statement-breakpoint
ALTER TABLE "T_products" ADD CONSTRAINT "T_products_C_public_id_unique" UNIQUE("C_public_id");