import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TYPE "public"."enum_products_trust_signals_type" ADD VALUE 'shield-check' BEFORE 'truck';
  ALTER TYPE "public"."enum_products_trust_signals_type" ADD VALUE 'lock' BEFORE 'truck';
  ALTER TYPE "public"."enum_products_trust_signals_type" ADD VALUE 'badge-check' BEFORE 'truck';
  ALTER TYPE "public"."enum_products_trust_signals_type" ADD VALUE 'package' BEFORE 'support';
  ALTER TYPE "public"."enum_products_trust_signals_type" ADD VALUE 'package-check' BEFORE 'support';
  ALTER TYPE "public"."enum_products_trust_signals_type" ADD VALUE 'plane' BEFORE 'support';
  ALTER TYPE "public"."enum_products_trust_signals_type" ADD VALUE 'clock' BEFORE 'support';
  ALTER TYPE "public"."enum_products_trust_signals_type" ADD VALUE 'headphones';
  ALTER TYPE "public"."enum_products_trust_signals_type" ADD VALUE 'headset';
  ALTER TYPE "public"."enum_products_trust_signals_type" ADD VALUE 'message-circle';
  ALTER TYPE "public"."enum_products_trust_signals_type" ADD VALUE 'phone';
  ALTER TYPE "public"."enum_products_trust_signals_type" ADD VALUE 'credit-card';
  ALTER TYPE "public"."enum_products_trust_signals_type" ADD VALUE 'wallet';
  ALTER TYPE "public"."enum_products_trust_signals_type" ADD VALUE 'banknote';
  ALTER TYPE "public"."enum_products_trust_signals_type" ADD VALUE 'indian-rupee';
  ALTER TYPE "public"."enum_products_trust_signals_type" ADD VALUE 'award';
  ALTER TYPE "public"."enum_products_trust_signals_type" ADD VALUE 'medal';
  ALTER TYPE "public"."enum_products_trust_signals_type" ADD VALUE 'gem';
  ALTER TYPE "public"."enum_products_trust_signals_type" ADD VALUE 'star';
  ALTER TYPE "public"."enum_products_trust_signals_type" ADD VALUE 'check-circle';
  ALTER TYPE "public"."enum_products_trust_signals_type" ADD VALUE 'refresh-cw';
  ALTER TYPE "public"."enum_products_trust_signals_type" ADD VALUE 'rotate-ccw';
  ALTER TYPE "public"."enum_products_trust_signals_type" ADD VALUE 'repeat';
  ALTER TYPE "public"."enum_products_trust_signals_type" ADD VALUE 'shopping-bag';
  ALTER TYPE "public"."enum_products_trust_signals_type" ADD VALUE 'shopping-cart';
  ALTER TYPE "public"."enum_products_trust_signals_type" ADD VALUE 'gift';
  ALTER TYPE "public"."enum_products_trust_signals_type" ADD VALUE 'leaf';
  ALTER TYPE "public"."enum_products_trust_signals_type" ADD VALUE 'recycle';
  ALTER TYPE "public"."enum_products_trust_signals_type" ADD VALUE 'sprout';
  ALTER TYPE "public"."enum__products_v_version_trust_signals_type" ADD VALUE 'shield-check' BEFORE 'truck';
  ALTER TYPE "public"."enum__products_v_version_trust_signals_type" ADD VALUE 'lock' BEFORE 'truck';
  ALTER TYPE "public"."enum__products_v_version_trust_signals_type" ADD VALUE 'badge-check' BEFORE 'truck';
  ALTER TYPE "public"."enum__products_v_version_trust_signals_type" ADD VALUE 'package' BEFORE 'support';
  ALTER TYPE "public"."enum__products_v_version_trust_signals_type" ADD VALUE 'package-check' BEFORE 'support';
  ALTER TYPE "public"."enum__products_v_version_trust_signals_type" ADD VALUE 'plane' BEFORE 'support';
  ALTER TYPE "public"."enum__products_v_version_trust_signals_type" ADD VALUE 'clock' BEFORE 'support';
  ALTER TYPE "public"."enum__products_v_version_trust_signals_type" ADD VALUE 'headphones';
  ALTER TYPE "public"."enum__products_v_version_trust_signals_type" ADD VALUE 'headset';
  ALTER TYPE "public"."enum__products_v_version_trust_signals_type" ADD VALUE 'message-circle';
  ALTER TYPE "public"."enum__products_v_version_trust_signals_type" ADD VALUE 'phone';
  ALTER TYPE "public"."enum__products_v_version_trust_signals_type" ADD VALUE 'credit-card';
  ALTER TYPE "public"."enum__products_v_version_trust_signals_type" ADD VALUE 'wallet';
  ALTER TYPE "public"."enum__products_v_version_trust_signals_type" ADD VALUE 'banknote';
  ALTER TYPE "public"."enum__products_v_version_trust_signals_type" ADD VALUE 'indian-rupee';
  ALTER TYPE "public"."enum__products_v_version_trust_signals_type" ADD VALUE 'award';
  ALTER TYPE "public"."enum__products_v_version_trust_signals_type" ADD VALUE 'medal';
  ALTER TYPE "public"."enum__products_v_version_trust_signals_type" ADD VALUE 'gem';
  ALTER TYPE "public"."enum__products_v_version_trust_signals_type" ADD VALUE 'star';
  ALTER TYPE "public"."enum__products_v_version_trust_signals_type" ADD VALUE 'check-circle';
  ALTER TYPE "public"."enum__products_v_version_trust_signals_type" ADD VALUE 'refresh-cw';
  ALTER TYPE "public"."enum__products_v_version_trust_signals_type" ADD VALUE 'rotate-ccw';
  ALTER TYPE "public"."enum__products_v_version_trust_signals_type" ADD VALUE 'repeat';
  ALTER TYPE "public"."enum__products_v_version_trust_signals_type" ADD VALUE 'shopping-bag';
  ALTER TYPE "public"."enum__products_v_version_trust_signals_type" ADD VALUE 'shopping-cart';
  ALTER TYPE "public"."enum__products_v_version_trust_signals_type" ADD VALUE 'gift';
  ALTER TYPE "public"."enum__products_v_version_trust_signals_type" ADD VALUE 'leaf';
  ALTER TYPE "public"."enum__products_v_version_trust_signals_type" ADD VALUE 'recycle';
  ALTER TYPE "public"."enum__products_v_version_trust_signals_type" ADD VALUE 'sprout';
  CREATE TABLE "site_header" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"show_site_name" boolean DEFAULT true,
  	"show_tagline" boolean DEFAULT true,
  	"primary_nav_limit" numeric DEFAULT 5,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "site_header_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"navigation_links_id" integer
  );
  
  ALTER TABLE "site_header_rels" ADD CONSTRAINT "site_header_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."site_header"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_header_rels" ADD CONSTRAINT "site_header_rels_navigation_links_fk" FOREIGN KEY ("navigation_links_id") REFERENCES "public"."navigation_links"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "site_header_rels_order_idx" ON "site_header_rels" USING btree ("order");
  CREATE INDEX "site_header_rels_parent_idx" ON "site_header_rels" USING btree ("parent_id");
  CREATE INDEX "site_header_rels_path_idx" ON "site_header_rels" USING btree ("path");
  CREATE INDEX "site_header_rels_navigation_links_id_idx" ON "site_header_rels" USING btree ("navigation_links_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "site_header" CASCADE;
  DROP TABLE "site_header_rels" CASCADE;
  ALTER TABLE "products_trust_signals" ALTER COLUMN "type" SET DATA TYPE text;
  ALTER TABLE "products_trust_signals" ALTER COLUMN "type" SET DEFAULT 'shield'::text;
  DROP TYPE "public"."enum_products_trust_signals_type";
  CREATE TYPE "public"."enum_products_trust_signals_type" AS ENUM('shield', 'truck', 'support');
  ALTER TABLE "products_trust_signals" ALTER COLUMN "type" SET DEFAULT 'shield'::"public"."enum_products_trust_signals_type";
  ALTER TABLE "products_trust_signals" ALTER COLUMN "type" SET DATA TYPE "public"."enum_products_trust_signals_type" USING "type"::"public"."enum_products_trust_signals_type";
  ALTER TABLE "_products_v_version_trust_signals" ALTER COLUMN "type" SET DATA TYPE text;
  ALTER TABLE "_products_v_version_trust_signals" ALTER COLUMN "type" SET DEFAULT 'shield'::text;
  DROP TYPE "public"."enum__products_v_version_trust_signals_type";
  CREATE TYPE "public"."enum__products_v_version_trust_signals_type" AS ENUM('shield', 'truck', 'support');
  ALTER TABLE "_products_v_version_trust_signals" ALTER COLUMN "type" SET DEFAULT 'shield'::"public"."enum__products_v_version_trust_signals_type";
  ALTER TABLE "_products_v_version_trust_signals" ALTER COLUMN "type" SET DATA TYPE "public"."enum__products_v_version_trust_signals_type" USING "type"::"public"."enum__products_v_version_trust_signals_type";`)
}
