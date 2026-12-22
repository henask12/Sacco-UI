/**
 * Stands in for @sacco/mocks/node in builds without sample-data mode (see next.config.ts),
 * so the sample data can never be bundled into a production build.
 */
export const mockServer = {
  listen(): never {
    throw new Error("Sample data is not part of this build. Build with NEXT_PUBLIC_API_MODE=mock to use it.");
  },
};
