import type { PlaywrightTestConfig } from "@playwright/test";

const config: PlaywrightTestConfig = {
  testDir: "tests",
  testMatch: "*.e2e.ts",
  use: {
    baseURL: "http://localhost:4173"
  },
  webServer: {
    command: "pnpm build && pnpm preview",
    port: 4173
  }
};

export default config;
