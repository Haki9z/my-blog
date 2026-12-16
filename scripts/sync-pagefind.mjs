import { cpSync, existsSync, rmSync } from "node:fs";
import { resolve } from "node:path";

// In CI / Cloudflare Pages builds, dist/pagefind is already served directly.
// Copying back into public/ is only needed for local `astro dev` search preview.
if (process.env.CI || process.env.CF_PAGES) {
  process.exit(0);
}

const src = resolve(process.cwd(), "dist", "pagefind");
const dest = resolve(process.cwd(), "public", "pagefind");

if (existsSync(src)) {
  rmSync(dest, { recursive: true, force: true });
  cpSync(src, dest, { recursive: true });
}
