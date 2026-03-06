// build-vercel.ts
import { $ } from "bun";
import { resolve } from "path";

import packageJson from "../package.json";
import { router } from "../src/registry";

// Establish directory structure
const BUILDERS_DIR = import.meta.dir;
const API_ROOT = resolve(BUILDERS_DIR, "..");
// Use Vercel Build Output API v3 — output goes into .vercel/output/
const VERCEL_OUTPUT = resolve(API_ROOT, ".vercel", "output");
const FUNC_DIR = resolve(VERCEL_OUTPUT, "functions", "index.func");
const DIST = FUNC_DIR; // bundle target is the function directory
const PUBLIC = resolve(API_ROOT, "public");

async function build() {
  console.log("🔨 Building for Vercel deployment...\n");

  try {
    // Build core package first
    console.log("📦 Building core package...");
    await $`bun run --filter core build`;
    console.log("✓ Core package built\n");

    // Bundle API application
    console.log("📦 Bundling API application...");

    const result = await Bun.build({
      entrypoints: [resolve(API_ROOT, "index.ts")],
      outdir: DIST,
      target: "node",
      format: "esm",
      splitting: false,
      minify: false,
      sourcemap: "none",
      // Bundle everything — Vercel Build Output API v3 does NOT auto-install
      // function-level package.json deps, so all deps must be inlined.
      naming: {
        entry: "index.js"
      }
    });

    if (!result.success) {
      console.error("❌ Build failed:");
      for (const message of result.logs) {
        console.error(message);
      }
      process.exit(1);
    }

    console.log("✓ API bundled successfully");
    console.log(`✓ Generated ${result.outputs.length} file(s)\n`);

    // --- Vercel Build Output API v3 ---

    // 1. Write .vc-config.json so Vercel treats this directory as a Node.js function
    console.log("📝 Writing .vc-config.json...");
    await Bun.write(
      resolve(FUNC_DIR, ".vc-config.json"),
      JSON.stringify({ runtime: "nodejs20.x", handler: "index.js", launcherType: "Nodejs" }, null, 2)
    );
    console.log("✓ .vc-config.json created\n");

    // 2. Write function-level package.json — type:module so Node.js treats it as ESM.
    // No dependencies needed since everything is bundled into index.js.
    console.log("📝 Writing package.json for function...");
    await Bun.write(
      resolve(FUNC_DIR, "package.json"),
      JSON.stringify({ type: "module" }, null, 2)
    );
    console.log("✓ package.json created\n");

    // 3. Write top-level config.json with a catch-all route to this function
    console.log("📝 Writing .vercel/output/config.json...");
    await Bun.write(
      resolve(VERCEL_OUTPUT, "config.json"),
      JSON.stringify({
        version: 3,
        routes: [
          { src: "/(.*)", dest: "/index" }
        ]
      }, null, 2)
    );
    console.log("✓ config.json created\n");

    // Generate open api documentation
    console.log("📄 Generating OpenAPI documentation...");

    const specs = router.getOpenAPIDocument({
      openapi: "3.0.0",
      info: {
        version: packageJson.version,
        title: packageJson.name
      }
    });

    await Bun.write(
      resolve(PUBLIC, "openapi.json"),
      JSON.stringify(specs, null, 2)
    );

    console.log("✅ OpenAPI spec generated at public/openapi.json");

    console.log("🎉 Build completed successfully!");
  } catch (error) {
    console.error("❌ Build failed:", error);
    process.exit(1);
  }
}

build();
