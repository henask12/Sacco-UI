// ESLint flat config for libraries (packages/*).
import js from "@eslint/js";
import { defineConfig } from "eslint/config";
import globals from "globals";
import tseslint from "typescript-eslint";
import { ignores, saccoRules } from "./shared.js";

export default defineConfig([
  ignores,
  js.configs.recommended,
  ...tseslint.configs.recommended,
  { languageOptions: { globals: { ...globals.browser, ...globals.node } } },
  saccoRules,
]);
