type Tree = Record<string, unknown>;

const isBranch = (value: unknown): value is Tree => typeof value === "object" && value !== null && !Array.isArray(value);

/** Dotted paths of the leaves in `a` that `b` does not have (to keep translation files in step). */
export function missingKeys(a: object, b: object, prefix = ""): string[] {
  const missing: string[] = [];
  for (const [key, value] of Object.entries(a)) {
    const path = prefix ? `${prefix}.${key}` : key;
    const other = (b as Tree)[key];
    if (isBranch(value)) missing.push(...missingKeys(value, isBranch(other) ? other : {}, path));
    else if (other === undefined || isBranch(other)) missing.push(path);
  }
  return missing;
}
