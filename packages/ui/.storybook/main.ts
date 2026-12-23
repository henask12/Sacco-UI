import type { StorybookConfig } from "@storybook/react-vite";
import tailwindcss from "@tailwindcss/vite";
import { selfAliases } from "../vite.aliases.ts";

// Component workshop for packages/ui (Vite builder). Stories must render in English and Amharic.
const config: StorybookConfig = {
  stories: ["../src/**/*.stories.@(ts|tsx)"],
  framework: { name: "@storybook/react-vite", options: {} },
  core: { disableTelemetry: true },
  async viteFinal(viteConfig) {
    viteConfig.plugins = [...(viteConfig.plugins ?? []), tailwindcss()];
    viteConfig.resolve = { ...viteConfig.resolve, alias: [...selfAliases] };
    return viteConfig;
  },
};

export default config;
