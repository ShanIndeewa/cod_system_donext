  /**
 * Database Seed Script
 *
 * Run with: bun packages/core/src/database/seed.ts
 *
 * You can also run specific parts:
 *   bun packages/core/src/database/seed.ts --only=admin
 *   bun packages/core/src/database/seed.ts --only=data
 */

import { initDatabase } from "./index";
import { setupAuth } from "../auth/setup";
import {
  brands,
  categories,
  products,
  productImages,
  productVariants
} from "./schema";

// ─────────────────────────────────────────────────────────────
// CONFIG — change these before running
// ─────────────────────────────────────────────────────────────
const DATABASE_URL = process.env.DATABASE_URL!;
const BETTER_AUTH_SECRET = process.env.BETTER_AUTH_SECRET ?? "dev-secret-key";
const WEB_URL = process.env.WEB_URL ?? "https://tech-shop-pied-xi.vercel.app";

const ADMIN = {
  name: "Admin",
  email: "admin@techshop.com",
  password: "Admin@123456" // Change this!
};

const SAMPLE_USER = {
  name: "John Doe",
  email: "john@example.com",
  password: "User@123456" // Change this!
};

// ─────────────────────────────────────────────────────────────
// HELPERS
// ─────────────────────────────────────────────────────────────
function slug(name: string) {
  return name.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "");
}

// ─────────────────────────────────────────────────────────────
// SEED DATA
// ─────────────────────────────────────────────────────────────

const BRANDS_DATA = [
  { name: "Intel", description: "Leading CPU manufacturer", imageUrl: null },
  { name: "AMD", description: "Advanced Micro Devices — CPUs & GPUs", imageUrl: null },
  { name: "NVIDIA", description: "Graphics processing units", imageUrl: null },
  { name: "Samsung", description: "Memory, SSDs, and monitors", imageUrl: null },
  { name: "Western Digital", description: "Storage solutions", imageUrl: null },
  { name: "Corsair", description: "PC components and peripherals", imageUrl: null },
  { name: "ASUS", description: "Motherboards, GPUs and laptops", imageUrl: null },
  { name: "MSI", description: "Motherboards, GPUs and gaming gear", imageUrl: null }
];

// Top-level categories
const TOP_CATEGORIES = [
  { name: "Components", description: "PC components and hardware" },
  { name: "Peripherals", description: "Input devices and accessories" },
  { name: "Storage", description: "SSDs, HDDs and drives" },
  { name: "Networking", description: "Routers, switches and adapters" }
];

// Sub-categories: key = parent name, value = list of children
const SUB_CATEGORIES: Record<string, string[]> = {
  Components: ["CPUs", "GPUs", "Motherboards", "RAM", "Power Supplies", "Cases", "Cooling"],
  Peripherals: ["Monitors", "Keyboards", "Mice", "Headsets", "Webcams"],
  Storage: ["SSDs", "Hard Drives", "USB Drives", "NAS Drives"],
  Networking: ["Routers", "Network Cards", "Switches", "Cables"]
};

// ─────────────────────────────────────────────────────────────
// SEED FUNCTIONS
// ─────────────────────────────────────────────────────────────

async function seedBrands(db: ReturnType<typeof initDatabase>) {
  console.log("🏷  Seeding brands...");

  const rows = BRANDS_DATA.map((b) => ({
    name: b.name,
    slug: slug(b.name),
    description: b.description,
    imageUrl: b.imageUrl,
    isActive: true
  }));

  await db
    .insert(brands)
    .values(rows)
    .onConflictDoNothing({ target: brands.slug });

  console.log(`   ✅ ${rows.length} brands inserted`);
}

async function seedCategories(db: ReturnType<typeof initDatabase>) {
  console.log("📁 Seeding categories...");

  // Insert top-level categories
  const topRows = TOP_CATEGORIES.map((c, i) => ({
    name: c.name,
    slug: slug(c.name),
    description: c.description,
    parentId: null as string | null,
    path: `/${slug(c.name)}`,
    level: 0,
    sortOrder: i,
    isActive: true
  }));

  const inserted = await db
    .insert(categories)
    .values(topRows)
    .onConflictDoNothing({ target: categories.slug })
    .returning({ id: categories.id, name: categories.name });

  // Build parent name → id map
  const parentMap: Record<string, string> = {};
  for (const row of inserted) {
    parentMap[row.name] = row.id;
  }

  // If any already existed, fetch them
  if (inserted.length < topRows.length) {
    const { eq } = await import("drizzle-orm");
    for (const c of TOP_CATEGORIES) {
      if (!parentMap[c.name]) {
        const [existing] = await db
          .select({ id: categories.id })
          .from(categories)
          .where(eq(categories.slug, slug(c.name)));
        if (existing) parentMap[c.name] = existing.id;
      }
    }
  }

  // Insert sub-categories
  let subCount = 0;
  for (const [parentName, children] of Object.entries(SUB_CATEGORIES)) {
    const parentId = parentMap[parentName];
    if (!parentId) continue;

    const subRows = children.map((name, i) => ({
      name,
      slug: slug(name),
      description: `${name} category`,
      parentId,
      path: `/${slug(parentName)}/${slug(name)}`,
      level: 1,
      sortOrder: i,
      isActive: true
    }));

    await db
      .insert(categories)
      .values(subRows)
      .onConflictDoNothing({ target: categories.slug });

    subCount += subRows.length;
  }

  console.log(`   ✅ ${topRows.length} top-level + ${subCount} sub-categories inserted`);
  return parentMap;
}

async function seedProducts(db: ReturnType<typeof initDatabase>) {
  console.log("📦 Seeding products...");
  const { eq } = await import("drizzle-orm");

  // Get brand IDs
  const brandRows = await db.select({ id: brands.id, name: brands.name }).from(brands);
  const brandMap: Record<string, string> = {};
  for (const b of brandRows) brandMap[b.name] = b.id;

  // Get category IDs
  const catRows = await db.select({ id: categories.id, slug: categories.slug }).from(categories);
  const catMap: Record<string, string> = {};
  for (const c of catRows) catMap[c.slug] = c.id;

  const img = (file: string) => `${WEB_URL}/assets/products/${file}`;

  const PRODUCTS_DATA = [
    {
      name: "Intel Core i9-14900K",
      slug: "intel-core-i9-14900k",
      description: "Intel's flagship desktop processor with 24 cores (8P+16E), up to 6.0 GHz boost clock.",
      shortDescription: "24-core flagship desktop CPU",
      price: "589.99",
      sku: "CPU-INTEL-I9-14900K",
      stockQuantity: 50,
      categorySlug: "cpus",
      brandName: "Intel",
      isFeatured: true,
      tags: "cpu,intel,processor,gaming",
      images: [img("intel-core-i9-14900k.jpg")]
    },
    {
      name: "AMD Ryzen 9 7950X",
      slug: "amd-ryzen-9-7950x",
      description: "AMD's top-of-the-line desktop processor with 16 cores and 32 threads, 5.7 GHz boost.",
      shortDescription: "16-core flagship desktop CPU",
      price: "549.99",
      sku: "CPU-AMD-R9-7950X",
      stockQuantity: 40,
      categorySlug: "cpus",
      brandName: "AMD",
      isFeatured: true,
      tags: "cpu,amd,ryzen,processor",
      images: [img("amd-ryzen-9-7950x.jpg")]
    },
    {
      name: "NVIDIA GeForce RTX 4090",
      slug: "nvidia-rtx-4090",
      description: "NVIDIA's fastest consumer GPU with 24GB GDDR6X, ideal for 4K gaming and AI workloads.",
      shortDescription: "NVIDIA flagship 24GB GPU",
      price: "1599.99",
      sku: "GPU-NVIDIA-RTX4090",
      stockQuantity: 20,
      categorySlug: "gpus",
      brandName: "NVIDIA",
      isFeatured: true,
      tags: "gpu,nvidia,rtx,graphics",
      images: [img("nvidia-rtx-4090.jpg")]
    },
    {
      name: "AMD Radeon RX 7900 XTX",
      slug: "amd-rx-7900-xtx",
      description: "AMD's flagship GPU with 24GB GDDR6 memory for 4K gaming.",
      shortDescription: "AMD flagship 24GB GPU",
      price: "999.99",
      sku: "GPU-AMD-RX7900XTX",
      stockQuantity: 25,
      categorySlug: "gpus",
      brandName: "AMD",
      isFeatured: false,
      tags: "gpu,amd,radeon,graphics",
      images: [img("amd-rx-7900-xtx.jpg")]
    },
    {
      name: "ASUS ROG Maximus Z790 Hero",
      slug: "asus-rog-maximus-z790-hero",
      description: "Premium Intel Z790 motherboard with DDR5 support, PCIe 5.0, and advanced overclocking.",
      shortDescription: "Premium Z790 ATX motherboard",
      price: "629.99",
      sku: "MB-ASUS-ROG-Z790-HERO",
      stockQuantity: 30,
      categorySlug: "motherboards",
      brandName: "ASUS",
      isFeatured: false,
      tags: "motherboard,asus,rog,z790,intel",
      images: [img("asus-rog-maximus-z790-hero.jpg")]
    },
    {
      name: "Corsair Vengeance DDR5 32GB",
      slug: "corsair-vengeance-ddr5-32gb",
      description: "32GB (2x16GB) DDR5-6000MHz CL36 RAM kit with Intel XMP 3.0 support.",
      shortDescription: "32GB DDR5-6000 RAM kit",
      price: "129.99",
      sku: "RAM-CORSAIR-DDR5-32GB",
      stockQuantity: 100,
      categorySlug: "ram",
      brandName: "Corsair",
      isFeatured: false,
      tags: "ram,ddr5,corsair,memory",
      images: [img("corsair-vengeance-ddr5-32gb.jpg")]
    },
    {
      name: "Samsung 990 Pro 2TB NVMe SSD",
      slug: "samsung-990-pro-2tb",
      description: "Samsung's fastest consumer NVMe SSD with PCIe 4.0, up to 7450 MB/s read speed.",
      shortDescription: "2TB PCIe 4.0 NVMe SSD",
      price: "179.99",
      sku: "SSD-SAMSUNG-990PRO-2TB",
      stockQuantity: 80,
      categorySlug: "ssds",
      brandName: "Samsung",
      isFeatured: true,
      tags: "ssd,samsung,nvme,storage",
      images: [img("samsung-990-pro-2tb.jpg")]
    },
    {
      name: "Western Digital Red Pro 8TB HDD",
      slug: "wd-red-pro-8tb",
      description: "NAS optimized 8TB hard drive for 24/7 workloads with 7200 RPM.",
      shortDescription: "8TB NAS hard drive",
      price: "219.99",
      sku: "HDD-WD-RED-PRO-8TB",
      stockQuantity: 60,
      categorySlug: "hard-drives",
      brandName: "Western Digital",
      isFeatured: false,
      tags: "hdd,nas,western-digital,storage",
      images: [img("wd-red-pro-8tb.jpg")]
    },
    {
      name: "Corsair RM1000x 1000W PSU",
      slug: "corsair-rm1000x-1000w",
      description: "80+ Gold certified 1000W fully modular power supply.",
      shortDescription: "1000W 80+ Gold modular PSU",
      price: "189.99",
      sku: "PSU-CORSAIR-RM1000X",
      stockQuantity: 45,
      categorySlug: "power-supplies",
      brandName: "Corsair",
      isFeatured: false,
      tags: "psu,corsair,power-supply",
      images: [img("corsair-rm1000x-1000w.jpg")]
    },
    {
      name: "Samsung Odyssey G9 49\" Monitor",
      slug: "samsung-odyssey-g9-49",
      description: "49\" Dual QHD curved gaming monitor, 240Hz, 1ms, with G-Sync and FreeSync.",
      shortDescription: "49\" curved 240Hz gaming monitor",
      price: "1299.99",
      sku: "MON-SAMSUNG-G9-49",
      stockQuantity: 15,
      categorySlug: "monitors",
      brandName: "Samsung",
      isFeatured: true,
      tags: "monitor,samsung,gaming,curved",
      images: [img("samsung-odyssey-g9-49.jpg")]
    }
  ];

  let count = 0;
  for (const p of PRODUCTS_DATA) {
    const categoryId = catMap[p.categorySlug];
    const brandId = brandMap[p.brandName];

    if (!categoryId) {
      console.warn(`   ⚠️  Category "${p.categorySlug}" not found, skipping ${p.name}`);
      continue;
    }

    const [inserted] = await db
      .insert(products)
      .values({
        name: p.name,
        slug: p.slug,
        description: p.description,
        shortDescription: p.shortDescription,
        price: p.price,
        sku: p.sku,
        stockQuantity: p.stockQuantity,
        categoryId,
        brandId: brandId ?? null,
        isActive: true,
        isFeatured: p.isFeatured,
        tags: p.tags
      })
      .onConflictDoNothing({ target: products.slug })
      .returning({ id: products.id });

    if (inserted && p.images.length > 0) {
      await db
        .insert(productImages)
        .values(
          p.images.map((url, i) => ({
            productId: inserted.id,
            imageUrl: url,
            altText: p.name,
            sortOrder: i,
            isThumbnail: i === 0
          }))
        )
        .onConflictDoNothing();
    }

    count++;
  }

  console.log(`   ✅ ${count} products inserted`);
}

async function seedAdmin(
  auth: ReturnType<typeof setupAuth>,
  db: ReturnType<typeof initDatabase>
) {
  console.log("👤 Creating admin user...");
  const { eq } = await import("drizzle-orm");
  const { users } = await import("./schema");

  try {
    // 1. Sign up via better-auth (handles password hashing)
    const res = await auth.api.signUpEmail({
      body: {
        name: ADMIN.name,
        email: ADMIN.email,
        password: ADMIN.password
      }
    });

    const userId = res?.user?.id;

    if (!userId) {
      console.log("   ⚠️  Admin signup returned no user — checking if already exists...");
      const [existing] = await db
        .select({ id: users.id, role: users.role })
        .from(users)
        .where(eq(users.email, ADMIN.email));

      if (existing) {
        if (existing.role !== "admin") {
          await db
            .update(users)
            .set({ role: "admin" })
            .where(eq(users.id, existing.id));
          console.log(`   ✅ Existing user promoted to admin: ${ADMIN.email}`);
        } else {
          console.log(`   ℹ️  Admin already exists and has correct role.`);
        }
      }
      return;
    }

    // 2. Directly set role = "admin" in the users table
    await db.update(users).set({ role: "admin" }).where(eq(users.id, userId));

    console.log(`   ✅ Admin created: ${ADMIN.email}`);
    console.log(`      Password : ${ADMIN.password}`);
    console.log(`      Role     : admin`);
  } catch (e: any) {
    const msg: string = e?.message ?? String(e);
    if (msg.toLowerCase().includes("already") || msg.toLowerCase().includes("unique")) {
      // User exists — ensure role is admin
      const { eq } = await import("drizzle-orm");
      const { users } = await import("./schema");
      const [existing] = await db
        .select({ id: users.id, role: users.role })
        .from(users)
        .where(eq(users.email, ADMIN.email));
      if (existing && existing.role !== "admin") {
        await db.update(users).set({ role: "admin" }).where(eq(users.id, existing.id));
        console.log(`   ✅ Existing user promoted to admin: ${ADMIN.email}`);
      } else {
        console.log(`   ℹ️  Admin already exists with correct role.`);
      }
    } else {
      console.error("   ❌ Admin creation error:", msg);
    }
  }
}

async function seedSampleUser(auth: ReturnType<typeof setupAuth>) {
  console.log("👤 Creating sample user...");

  try {
    await auth.api.signUpEmail({
      body: {
        name: SAMPLE_USER.name,
        email: SAMPLE_USER.email,
        password: SAMPLE_USER.password
      }
    });
    console.log(`   ✅ Sample user created: ${SAMPLE_USER.email} (password: ${SAMPLE_USER.password})`);
  } catch (e: any) {
    if (e?.message?.includes("already")) {
      console.log(`   ℹ️  Sample user already exists.`);
    } else {
      console.error("   ❌ Sample user creation error:", e?.message ?? e);
    }
  }
}

// ─────────────────────────────────────────────────────────────
// MAIN
// ─────────────────────────────────────────────────────────────

async function main() {
  if (!DATABASE_URL) {
    console.error("❌ DATABASE_URL is not set. Add it to your .env file or export it.");
    process.exit(1);
  }

  const only = process.argv.find((a) => a.startsWith("--only="))?.split("=")[1];

  console.log("🌱 Starting seed...\n");

  const db = initDatabase(DATABASE_URL);
  const auth = setupAuth({ database: db, secret: BETTER_AUTH_SECRET });

  if (!only || only === "data") {
    await seedBrands(db);
    await seedCategories(db);
    await seedProducts(db);
  }

  if (!only || only === "admin") {
    await seedAdmin(auth, db);
    await seedSampleUser(auth);
  }

  console.log("\n✅ Seed complete!");
}

main().catch((e) => {
  console.error("Seed failed:", e);
  process.exit(1);
});
