// Rules shared by every package (see CLAUDE.md: money as strings/decimal.js, no `any`).
export const ignores = {
  ignores: [
    "**/node_modules/**",
    "**/.next/**",
    "**/dist/**",
    "**/coverage/**",
    "**/storybook-static/**",
    "**/src/generated/**",
    "**/next-env.d.ts",
  ],
};

export const saccoRules = {
  rules: {
    "@typescript-eslint/no-explicit-any": "error",
    "@typescript-eslint/consistent-type-imports": ["error", { fixStyle: "inline-type-imports" }],
    "no-restricted-globals": [
      "error",
      { name: "parseFloat", message: "Never parse money or rates with parseFloat — use @sacco/lib/money." },
    ],
    "no-restricted-properties": [
      "error",
      { object: "Number", property: "parseFloat", message: "Never parse money or rates with parseFloat — use @sacco/lib/money." },
      { object: "Math", property: "round", message: "Round money only with @sacco/lib/money round()/toAmountString()." },
    ],
  },
};
