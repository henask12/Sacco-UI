import { fileURLToPath } from "node:url";

const src = fileURLToPath(new URL("./src/", import.meta.url));

/**
 * shadcn primitives import this package by its own name (`@sacco/ui/components/button`, as the
 * CLI aliases in components.json say). Apps resolve that through package.json "exports"; the
 * package's own Vitest and Storybook runs resolve it with these aliases.
 */
export const selfAliases = [
  { find: /^@sacco\/ui\/components\/(.*)$/, replacement: `${src}components/ui/$1` },
  { find: /^@sacco\/ui\/lib\/(.*)$/, replacement: `${src}lib/$1` },
  { find: /^@sacco\/ui\/hooks\/(.*)$/, replacement: `${src}hooks/$1` },
];
