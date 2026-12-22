import path from "node:path";
import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./i18n/request.ts");

// Sample data (packages/mocks) is only bundled when building in sample-data mode.
// Every other build resolves the package to an empty stub, so it cannot ship by accident.
const sampleDataMode = process.env.NEXT_PUBLIC_API_MODE === "mock";
const sampleDataAlias: Record<string, string> = sampleDataMode
  ? {}
  : { "@sacco/mocks": "./lib/no-sample-data.ts", "@sacco/mocks/node": "./lib/no-sample-data.ts" };

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const config: NextConfig = {
  // Standalone output runs as a plain Node.js service (IIS/systemd, no Docker) — docs/04-architecture.md §11
  output: "standalone",
  outputFileTracingRoot: path.resolve(process.cwd(), "../.."),
  transpilePackages: ["@sacco/ui", "@sacco/lib", "@sacco/api-client", ...(sampleDataMode ? ["@sacco/mocks"] : [])],
  turbopack: { resolveAlias: sampleDataAlias },
  webpack(webpackConfig) {
    for (const [from, to] of Object.entries(sampleDataAlias))
      webpackConfig.resolve.alias[from] = path.resolve(process.cwd(), to);
    return webpackConfig;
  },
  poweredByHeader: false,
  reactStrictMode: true,
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default withNextIntl(config);
