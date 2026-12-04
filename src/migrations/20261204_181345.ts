import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "pages_blocks_ecommerce_hero" ADD COLUMN "eyebrow" varchar DEFAULT 'Discover something new';
  ALTER TABLE "_pages_v_blocks_ecommerce_hero" ADD COLUMN "eyebrow" varchar DEFAULT 'Discover something new';
  ALTER TABLE "site_settings" ADD COLUMN "shipping_enable_fixed_rate" boolean DEFAULT false;
  ALTER TABLE "site_settings" ADD COLUMN "shipping_fixed_rate" numeric;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "pages_blocks_ecommerce_hero" DROP COLUMN "eyebrow";
  ALTER TABLE "_pages_v_blocks_ecommerce_hero" DROP COLUMN "eyebrow";
  ALTER TABLE "site_settings" DROP COLUMN "shipping_enable_fixed_rate";
  ALTER TABLE "site_settings" DROP COLUMN "shipping_fixed_rate";`)
}
