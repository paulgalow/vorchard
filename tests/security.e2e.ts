import { readFile, readdir } from "node:fs/promises";
import { expect, test } from "@playwright/test";
import { gotoHydrated } from "./helpers";

interface VercelConfig {
  headers: { source: string; headers: { key: string; value: string }[] }[];
}

test("loads without CSP or Trusted Types violations", async ({ page }) => {
  const consoleProblems: string[] = [];

  page.on("console", (message) => {
    if (["error", "warning"].includes(message.type())) consoleProblems.push(message.text());
  });
  await page.addInitScript(() => {
    document.addEventListener("securitypolicyviolation", (event) => {
      document.documentElement.dataset.violations = `${document.documentElement.dataset.violations ?? ""}${event.violatedDirective}: ${event.blockedURI};`;
    });
  });

  await gotoHydrated(page, "/");
  await page.getByLabel("Authentication method").selectOption("mutual-rsa");
  await expect(page.getByLabel("Certificate bundle password")).toBeVisible();

  const csp = await page
    .locator('meta[http-equiv="content-security-policy"]')
    .getAttribute("content");

  expect(csp).toContain("require-trusted-types-for 'script'");
  expect(await page.evaluate(() => document.documentElement.dataset.violations)).toBeUndefined();
  expect(consoleProblems).toEqual([]);
});

test("sends the security headers on every response", async () => {
  const config: VercelConfig = JSON.parse(await readFile("vercel.json", "utf8"));
  const [rule] = config.headers;
  const headers = Object.fromEntries(rule.headers.map(({ key, value }) => [key, value]));

  expect(rule.source).toBe("/(.*)");
  expect(headers["Content-Security-Policy"]).toBe("frame-ancestors 'none'");
  expect(headers["X-Content-Type-Options"]).toBe("nosniff");
  expect(headers["Referrer-Policy"]).toBe("no-referrer");

  const denied = ["camera", "microphone", "geolocation"];

  for (const feature of denied) {
    expect(headers["Permissions-Policy"]).toContain(`${feature}=()`);
  }
});

test("replaces the referrer meta tag with a header", async ({ page }) => {
  await gotoHydrated(page, "/");

  await expect(page.locator('meta[name="referrer"]')).toHaveCount(0);
});

test("deploys no function", async () => {
  const output = await readdir(".vercel/output").catch(() => []);

  expect(output).toContain("static");
  expect(output).not.toContain("functions");
});

test("routes no request to a function", async () => {
  const config: { routes: { dest?: string }[] } = JSON.parse(
    await readFile(".vercel/output/config.json", "utf8")
  );

  expect(config.routes.filter((route) => route.dest)).toEqual([]);
});
