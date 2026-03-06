/**
 * One-time script to update product images in the DB with real hosted URLs.
 * Run with: bun packages/core/src/database/update-images.ts
 */
import { neon } from "@neondatabase/serverless";

const WEB_URL = process.env.WEB_URL ?? "https://tech-shop-pied-xi.vercel.app";
const img = (file: string) => `${WEB_URL}/assets/products/${file}`;

// Product ID → image file (IDs taken from DB screenshot)
const PRODUCT_IMAGES: { id: string; slug: string; file: string }[] = [
  { id: "2df3e209-398a-4ebd-8fbc-44aebd820b74", slug: "intel-core-i9-14900k",        file: "intel-core-i9-14900k.jpg" },
  { id: "1e109ee2-29a5-438e-b317-7c2cfd8a80b1", slug: "amd-ryzen-9-7950x",           file: "amd-ryzen-9-7950x.jpg" },
  { id: "6bc00104-dd39-4765-a065-ab7b0f79e747", slug: "nvidia-rtx-4090",             file: "nvidia-rtx-4090.jpg" },
  { id: "67c209b3-0081-4f15-8515-c75f0c92c6ea", slug: "amd-rx-7900-xtx",             file: "amd-rx-7900-xtx.jpg" },
  { id: "54321fb6-5f80-4d00-805f-e4ff07dc2539", slug: "asus-rog-maximus-z790-hero",  file: "asus-rog-maximus-z790-hero.jpg" },
  { id: "01c309c0-2176-4691-a34b-abad16125389", slug: "corsair-vengeance-ddr5-32gb", file: "corsair-vengeance-ddr5-32gb.jpg" },
  { id: "c49fc5ce-33f1-433f-b15e-b03f31878aa2", slug: "samsung-990-pro-2tb",         file: "samsung-990-pro-2tb.jpg" },
  { id: "389a0927-6b01-4696-b960-60d7d6b99f93", slug: "wd-red-pro-8tb",              file: "wd-red-pro-8tb.jpg" },
  { id: "b3d76bbe-8689-480f-824d-02a2b24b144d", slug: "corsair-rm1000x-1000w",       file: "corsair-rm1000x-1000w.jpg" },
  { id: "310b1c09-2948-421a-803f-29d9d996af88", slug: "samsung-odyssey-g9-49",       file: "samsung-odyssey-g9-49.jpg" },
];

async function main() {
  if (!process.env.DATABASE_URL) {
    console.error("❌ DATABASE_URL is not set.");
    process.exit(1);
  }

  const sql = neon(process.env.DATABASE_URL);

  let updated = 0;
  for (const p of PRODUCT_IMAGES) {
    const imageUrl = img(p.file);

    // Delete existing images for this product
    await sql`DELETE FROM product_images WHERE product_id = ${p.id}`;

    // Insert new image
    await sql`
      INSERT INTO product_images (id, product_id, image_url, alt_text, sort_order, is_thumbnail)
      VALUES (gen_random_uuid(), ${p.id}, ${imageUrl}, ${p.slug}, 0, true)
    `;

    console.log(`✅ ${p.slug}`);
    updated++;
  }

  console.log(`\n✅ Done! Updated images for ${updated} products.`);
}

main().catch((e) => {
  console.error("Failed:", e);
  process.exit(1);
});
