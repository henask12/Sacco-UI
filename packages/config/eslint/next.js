// ESLint flat config for the Next.js apps (apps/*).
import { defineConfig } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import { ignores, saccoRules } from "./shared.js";

export default defineConfig([ignores, ...nextVitals, ...nextTs, saccoRules]);
