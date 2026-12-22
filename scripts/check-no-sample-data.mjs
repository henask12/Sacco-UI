// Fails when a production build contains the sample-data handlers (packages/mocks).
// Usage: node scripts/check-no-sample-data.mjs apps/staff/.next
import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";

const root = process.argv[2];
if (!root) {
  console.error("usage: node scripts/check-no-sample-data.mjs <.next directory>");
  process.exit(2);
}
const markers = ["MOCK_ROUTE_NOT_IMPLEMENTED", "sacco-mock.local"];
const found = [];

// .next/dev holds `next dev` output (sample-data mode is allowed there); it is not part of a build.
const skipped = new Set([join(root, "dev"), join(root, "cache")]);

async function walk(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      if (!skipped.has(path)) await walk(path);
    }
    else if (/\.(js|mjs|cjs|json|html)$/.test(entry.name)) {
      const text = await readFile(path, "utf8");
      if (markers.some((m) => text.includes(m))) found.push(path);
    }
  }
}

await walk(root);
if (found.length) {
  console.error(`Sample data found in the production build (${found.length} files):\n${found.join("\n")}`);
  process.exit(1);
}
console.log(`No sample data in ${root}`);
