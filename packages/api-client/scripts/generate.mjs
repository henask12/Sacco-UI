// Generates TypeScript types for each API surface from its OpenAPI document.
// - With SACCO_API_URL set (e.g. http://localhost:5080), downloads <url>/openapi/<surface>-v1.json
//   and saves a copy in specs/ (commit both the spec and the generated types).
// - Without it, uses the committed specs/ files.
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import openapiTS, { astToString } from "openapi-typescript";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const surfaces = ["staff", "member", "platform"];
const apiUrl = process.env.SACCO_API_URL?.replace(/\/$/, "");

await mkdir(join(root, "src/generated"), { recursive: true });

for (const surface of surfaces) {
  const specPath = join(root, "specs", `${surface}-v1.json`);
  if (apiUrl) {
    const url = `${apiUrl}/openapi/${surface}-v1.json`;
    const response = await fetch(url);
    if (!response.ok) throw new Error(`GET ${url} failed: ${response.status}`);
    await writeFile(specPath, JSON.stringify(await response.json(), null, 2) + "\n");
  }
  const spec = JSON.parse(await readFile(specPath, "utf8"));
  const ast = await openapiTS(spec);
  const header = `// GENERATED from specs/${surface}-v1.json by scripts/generate.mjs — do not edit.\n`;
  await writeFile(join(root, "src/generated", `${surface}.ts`), header + astToString(ast));
  console.log(`generated src/generated/${surface}.ts`);
}
