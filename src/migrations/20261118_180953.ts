import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_pages_blocks_hero_banners_banners_aspect_ratio" AS ENUM('2:1', '9:16', '16:9', '4:3', '1:1', '3:1', '21:9');
  CREATE TYPE "public"."enum_pages_blocks_hero_banners_banners_width_layout" AS ENUM('container', 'full-width');
  CREATE TYPE "public"."enum_pages_blocks_hero_banners_banners_top_spacing" AS ENUM('default', 'none');
  CREATE TYPE "public"."enum_pages_blocks_hero_banners_banners_mobile_aspect_ratio" AS ENUM('4:5', '9:16', '16:9', '4:3', '1:1', '3:1', '21:9');
  CREATE TYPE "public"."enum__pages_v_blocks_hero_banners_banners_aspect_ratio" AS ENUM('2:1', '9:16', '16:9', '4:3', '1:1', '3:1', '21:9');
  CREATE TYPE "public"."enum__pages_v_blocks_hero_banners_banners_width_layout" AS ENUM('container', 'full-width');
  CREATE TYPE "public"."enum__pages_v_blocks_hero_banners_banners_top_spacing" AS ENUM('default', 'none');
  CREATE TYPE "public"."enum__pages_v_blocks_hero_banners_banners_mobile_aspect_ratio" AS ENUM('4:5', '9:16', '16:9', '4:3', '1:1', '3:1', '21:9');
  CREATE TYPE "public"."enum_navigation_links_seo_settings_change_frequency" AS ENUM('always', 'hourly', 'daily', 'weekly', 'monthly', 'yearly', 'never');
  CREATE TABLE "shipping_quotes_options" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"hash" varchar NOT NULL,
  	"courier_id" numeric NOT NULL,
  	"courier_name" varchar NOT NULL,
  	"rate" numeric NOT NULL,
  	"estimated_delivery_days" varchar NOT NULL,
  	"estimated_delivery_date" varchar,
  	"rating" numeric
  );
  
  CREATE TABLE "shipping_quotes" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"customer_id" integer NOT NULL,
  	"destination_pincode" varchar NOT NULL,
  	"provider" varchar DEFAULT 'shiprocket' NOT NULL,
  	"expires_at" timestamp(3) with time zone NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "navigation_links" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"label" varchar NOT NULL,
  	"href" varchar NOT NULL,
  	"new_tab" boolean DEFAULT false,
  	"seo_settings_index" boolean DEFAULT true,
  	"seo_settings_include_in_sitemap" boolean DEFAULT true,
  	"seo_settings_change_frequency" "enum_navigation_links_seo_settings_change_frequency" DEFAULT 'monthly',
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "shipment_tracking" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order_id" integer NOT NULL,
  	"customer_order_id" varchar,
  	"shipment_id" varchar,
  	"awb_code" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "receipts_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"product_id" integer NOT NULL,
  	"variant_id" integer,
  	"quantity" numeric NOT NULL,
  	"unit_price" numeric NOT NULL,
  	"line_total" numeric NOT NULL
  );
  
  CREATE TABLE "receipts" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order_id" integer NOT NULL,
  	"issued_at" timestamp(3) with time zone NOT NULL,
  	"currency" varchar DEFAULT 'INR' NOT NULL,
  	"pricing_subtotal" numeric NOT NULL,
  	"pricing_discount" numeric DEFAULT 0 NOT NULL,
  	"pricing_shipping_charge" numeric DEFAULT 0 NOT NULL,
  	"pricing_grand_total" numeric NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "site_footer_nav_groups" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar NOT NULL
  );
  
  CREATE TABLE "site_footer" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"show_site_name" boolean DEFAULT true,
  	"show_tagline" boolean DEFAULT true,
  	"brand_description" varchar,
  	"brand_copyright_text" varchar DEFAULT '© ##brand. All rights reserved.',
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "site_footer_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"navigation_links_id" integer
  );
  
  ALTER TABLE "pages_blocks_hero_banners_banners" ADD COLUMN "aspect_ratio" "enum_pages_blocks_hero_banners_banners_aspect_ratio" DEFAULT '2:1';
  ALTER TABLE "pages_blocks_hero_banners_banners" ADD COLUMN "width_layout" "enum_pages_blocks_hero_banners_banners_width_layout" DEFAULT 'container';
  ALTER TABLE "pages_blocks_hero_banners_banners" ADD COLUMN "top_spacing" "enum_pages_blocks_hero_banners_banners_top_spacing" DEFAULT 'default';
  ALTER TABLE "pages_blocks_hero_banners_banners" ADD COLUMN "mobile_aspect_ratio" "enum_pages_blocks_hero_banners_banners_mobile_aspect_ratio" DEFAULT '4:5';
  ALTER TABLE "_pages_v_blocks_hero_banners_banners" ADD COLUMN "aspect_ratio" "enum__pages_v_blocks_hero_banners_banners_aspect_ratio" DEFAULT '2:1';
  ALTER TABLE "_pages_v_blocks_hero_banners_banners" ADD COLUMN "width_layout" "enum__pages_v_blocks_hero_banners_banners_width_layout" DEFAULT 'container';
  ALTER TABLE "_pages_v_blocks_hero_banners_banners" ADD COLUMN "top_spacing" "enum__pages_v_blocks_hero_banners_banners_top_spacing" DEFAULT 'default';
  ALTER TABLE "_pages_v_blocks_hero_banners_banners" ADD COLUMN "mobile_aspect_ratio" "enum__pages_v_blocks_hero_banners_banners_mobile_aspect_ratio" DEFAULT '4:5';
  ALTER TABLE "orders" ADD COLUMN "order_id" varchar;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "shipping_quotes_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "navigation_links_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "shipment_tracking_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "receipts_id" integer;
  ALTER TABLE "header" ADD COLUMN "show_site_name" boolean DEFAULT true;
  ALTER TABLE "header" ADD COLUMN "show_tagline" boolean DEFAULT true;
  ALTER TABLE "site_settings" ADD COLUMN "site_name" varchar DEFAULT 'Site Name';
  ALTER TABLE "site_settings" ADD COLUMN "tagline" varchar DEFAULT 'Site Tagline';
  ALTER TABLE "site_settings" ADD COLUMN "logo_id" integer;
  ALTER TABLE "site_settings" ADD COLUMN "shipping_free_shipping_threshold" numeric DEFAULT 0;
  ALTER TABLE "site_settings" ADD COLUMN "payment_display_name" varchar DEFAULT 'My Store' NOT NULL;
  ALTER TABLE "site_settings" ADD COLUMN "payment_description" varchar DEFAULT 'Order payment';
  ALTER TABLE "shipping_quotes_options" ADD CONSTRAINT "shipping_quotes_options_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."shipping_quotes"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "shipping_quotes" ADD CONSTRAINT "shipping_quotes_customer_id_users_id_fk" FOREIGN KEY ("customer_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "shipment_tracking" ADD CONSTRAINT "shipment_tracking_order_id_orders_id_fk" FOREIGN KEY ("order_id") REFERENCES "public"."orders"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "receipts_items" ADD CONSTRAINT "receipts_items_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "receipts_items" ADD CONSTRAINT "receipts_items_variant_id_variants_id_fk" FOREIGN KEY ("variant_id") REFERENCES "public"."variants"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "receipts_items" ADD CONSTRAINT "receipts_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."receipts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "receipts" ADD CONSTRAINT "receipts_order_id_orders_id_fk" FOREIGN KEY ("order_id") REFERENCES "public"."orders"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "site_footer_nav_groups" ADD CONSTRAINT "site_footer_nav_groups_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_footer"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_footer_rels" ADD CONSTRAINT "site_footer_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."site_footer"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_footer_rels" ADD CONSTRAINT "site_footer_rels_navigation_links_fk" FOREIGN KEY ("navigation_links_id") REFERENCES "public"."navigation_links"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "shipping_quotes_options_order_idx" ON "shipping_quotes_options" USING btree ("_order");
  CREATE INDEX "shipping_quotes_options_parent_id_idx" ON "shipping_quotes_options" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "shipping_quotes_customer_idx" ON "shipping_quotes" USING btree ("customer_id");
  CREATE INDEX "shipping_quotes_updated_at_idx" ON "shipping_quotes" USING btree ("updated_at");
  CREATE INDEX "shipping_quotes_created_at_idx" ON "shipping_quotes" USING btree ("created_at");
  CREATE UNIQUE INDEX "navigation_links_href_idx" ON "navigation_links" USING btree ("href");
  CREATE INDEX "navigation_links_updated_at_idx" ON "navigation_links" USING btree ("updated_at");
  CREATE INDEX "navigation_links_created_at_idx" ON "navigation_links" USING btree ("created_at");
  CREATE INDEX "shipment_tracking_order_idx" ON "shipment_tracking" USING btree ("order_id");
  CREATE INDEX "shipment_tracking_customer_order_id_idx" ON "shipment_tracking" USING btree ("customer_order_id");
  CREATE INDEX "shipment_tracking_shipment_id_idx" ON "shipment_tracking" USING btree ("shipment_id");
  CREATE UNIQUE INDEX "shipment_tracking_awb_code_idx" ON "shipment_tracking" USING btree ("awb_code");
  CREATE INDEX "shipment_tracking_updated_at_idx" ON "shipment_tracking" USING btree ("updated_at");
  CREATE INDEX "shipment_tracking_created_at_idx" ON "shipment_tracking" USING btree ("created_at");
  CREATE INDEX "receipts_items_order_idx" ON "receipts_items" USING btree ("_order");
  CREATE INDEX "receipts_items_parent_id_idx" ON "receipts_items" USING btree ("_parent_id");
  CREATE INDEX "receipts_items_product_idx" ON "receipts_items" USING btree ("product_id");
  CREATE INDEX "receipts_items_variant_idx" ON "receipts_items" USING btree ("variant_id");
  CREATE UNIQUE INDEX "receipts_order_idx" ON "receipts" USING btree ("order_id");
  CREATE INDEX "receipts_updated_at_idx" ON "receipts" USING btree ("updated_at");
  CREATE INDEX "receipts_created_at_idx" ON "receipts" USING btree ("created_at");
  CREATE INDEX "site_footer_nav_groups_order_idx" ON "site_footer_nav_groups" USING btree ("_order");
  CREATE INDEX "site_footer_nav_groups_parent_id_idx" ON "site_footer_nav_groups" USING btree ("_parent_id");
  CREATE INDEX "site_footer_rels_order_idx" ON "site_footer_rels" USING btree ("order");
  CREATE INDEX "site_footer_rels_parent_idx" ON "site_footer_rels" USING btree ("parent_id");
  CREATE INDEX "site_footer_rels_path_idx" ON "site_footer_rels" USING btree ("path");
  CREATE INDEX "site_footer_rels_navigation_links_id_idx" ON "site_footer_rels" USING btree ("navigation_links_id");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_shipping_quotes_fk" FOREIGN KEY ("shipping_quotes_id") REFERENCES "public"."shipping_quotes"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_navigation_links_fk" FOREIGN KEY ("navigation_links_id") REFERENCES "public"."navigation_links"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_shipment_tracking_fk" FOREIGN KEY ("shipment_tracking_id") REFERENCES "public"."shipment_tracking"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_receipts_fk" FOREIGN KEY ("receipts_id") REFERENCES "public"."receipts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_settings" ADD CONSTRAINT "site_settings_logo_id_media_id_fk" FOREIGN KEY ("logo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE UNIQUE INDEX "orders_order_id_idx" ON "orders" USING btree ("order_id");
  CREATE INDEX "payload_locked_documents_rels_shipping_quotes_id_idx" ON "payload_locked_documents_rels" USING btree ("shipping_quotes_id");
  CREATE INDEX "payload_locked_documents_rels_navigation_links_id_idx" ON "payload_locked_documents_rels" USING btree ("navigation_links_id");
  CREATE INDEX "payload_locked_documents_rels_shipment_tracking_id_idx" ON "payload_locked_documents_rels" USING btree ("shipment_tracking_id");
  CREATE INDEX "payload_locked_documents_rels_receipts_id_idx" ON "payload_locked_documents_rels" USING btree ("receipts_id");
  CREATE INDEX "site_settings_logo_idx" ON "site_settings" USING btree ("logo_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "shipping_quotes_options" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "shipping_quotes" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "navigation_links" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "shipment_tracking" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "receipts_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "receipts" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_footer_nav_groups" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_footer" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_footer_rels" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "shipping_quotes_options" CASCADE;
  DROP TABLE "shipping_quotes" CASCADE;
  DROP TABLE "navigation_links" CASCADE;
  DROP TABLE "shipment_tracking" CASCADE;
  DROP TABLE "receipts_items" CASCADE;
  DROP TABLE "receipts" CASCADE;
  DROP TABLE "site_footer_nav_groups" CASCADE;
  DROP TABLE "site_footer" CASCADE;
  DROP TABLE "site_footer_rels" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_shipping_quotes_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_navigation_links_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_shipment_tracking_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_receipts_fk";
  
  ALTER TABLE "site_settings" DROP CONSTRAINT "site_settings_logo_id_media_id_fk";
  
  DROP INDEX "orders_order_id_idx";
  DROP INDEX "payload_locked_documents_rels_shipping_quotes_id_idx";
  DROP INDEX "payload_locked_documents_rels_navigation_links_id_idx";
  DROP INDEX "payload_locked_documents_rels_shipment_tracking_id_idx";
  DROP INDEX "payload_locked_documents_rels_receipts_id_idx";
  DROP INDEX "site_settings_logo_idx";
  ALTER TABLE "pages_blocks_hero_banners_banners" DROP COLUMN "aspect_ratio";
  ALTER TABLE "pages_blocks_hero_banners_banners" DROP COLUMN "width_layout";
  ALTER TABLE "pages_blocks_hero_banners_banners" DROP COLUMN "top_spacing";
  ALTER TABLE "pages_blocks_hero_banners_banners" DROP COLUMN "mobile_aspect_ratio";
  ALTER TABLE "_pages_v_blocks_hero_banners_banners" DROP COLUMN "aspect_ratio";
  ALTER TABLE "_pages_v_blocks_hero_banners_banners" DROP COLUMN "width_layout";
  ALTER TABLE "_pages_v_blocks_hero_banners_banners" DROP COLUMN "top_spacing";
  ALTER TABLE "_pages_v_blocks_hero_banners_banners" DROP COLUMN "mobile_aspect_ratio";
  ALTER TABLE "orders" DROP COLUMN "order_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "shipping_quotes_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "navigation_links_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "shipment_tracking_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "receipts_id";
  ALTER TABLE "header" DROP COLUMN "show_site_name";
  ALTER TABLE "header" DROP COLUMN "show_tagline";
  ALTER TABLE "site_settings" DROP COLUMN "site_name";
  ALTER TABLE "site_settings" DROP COLUMN "tagline";
  ALTER TABLE "site_settings" DROP COLUMN "logo_id";
  ALTER TABLE "site_settings" DROP COLUMN "shipping_free_shipping_threshold";
  ALTER TABLE "site_settings" DROP COLUMN "payment_display_name";
  ALTER TABLE "site_settings" DROP COLUMN "payment_description";
  DROP TYPE "public"."enum_pages_blocks_hero_banners_banners_aspect_ratio";
  DROP TYPE "public"."enum_pages_blocks_hero_banners_banners_width_layout";
  DROP TYPE "public"."enum_pages_blocks_hero_banners_banners_top_spacing";
  DROP TYPE "public"."enum_pages_blocks_hero_banners_banners_mobile_aspect_ratio";
  DROP TYPE "public"."enum__pages_v_blocks_hero_banners_banners_aspect_ratio";
  DROP TYPE "public"."enum__pages_v_blocks_hero_banners_banners_width_layout";
  DROP TYPE "public"."enum__pages_v_blocks_hero_banners_banners_top_spacing";
  DROP TYPE "public"."enum__pages_v_blocks_hero_banners_banners_mobile_aspect_ratio";
  DROP TYPE "public"."enum_navigation_links_seo_settings_change_frequency";`)
}
