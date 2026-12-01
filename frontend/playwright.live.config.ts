import { defineConfig } from "@playwright/test";

export default defineConfig({
    testDir: "./tests/e2e",
    timeout: 45_000,
    expect: { timeout: 10_000 },
    fullyParallel: true,
    reporter: [["list"]],
    use: {
        baseURL: process.env.PLAYWRIGHT_BASE_URL ?? "http://localhost:5433",
        channel: process.env.PLAYWRIGHT_CHANNEL ?? "chrome",
        headless: true,
    },
});
