// Makes a Next.js standalone build self-contained by copying static assets next to server.js.
// Run from an app folder after `next build` (wired as the app's "postbuild" script).
// Deploy the folder .next/standalone and start it with: node apps/<app>/server.js
import { cp, access } from "node:fs/promises";
import { basename, join } from "node:path";

const appDir = process.cwd();
const app = basename(appDir);
const target = join(appDir, ".next", "standalone", "apps", app);

await cp(join(appDir, ".next", "static"), join(target, ".next", "static"), { recursive: true });
try {
  await access(join(appDir, "public"));
  await cp(join(appDir, "public"), join(target, "public"), { recursive: true });
} catch {
  // no public folder
}
console.log(`standalone assets copied for ${app}`);
