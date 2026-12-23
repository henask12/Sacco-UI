/**
 * Merge class names; later Tailwind classes win over earlier conflicting ones.
 * Uses shadcn's `cn` package (the same one the CLI-generated primitives import),
 * so composites and primitives merge classes identically.
 */
export { cn, type ClassValue } from "cn";
