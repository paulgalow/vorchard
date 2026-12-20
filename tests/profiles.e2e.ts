import { readFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { expect, test } from "@playwright/test";
import { downloadProfile, fillCommonFields, maskUuids } from "./helpers";

const dir = dirname(fileURLToPath(import.meta.url));

test("generates an EAP-MSCHAPv2 configuration profile", async ({ page }) => {
  await page.goto("/");
  await fillCommonFields(page);

  const { download, profile } = await downloadProfile(page);

  expect(download.suggestedFilename()).toBe("jane.doe.vpn.mobileconfig");

  const identity = profile.match(/<key>AuthName<\/key>\s*<string>([^<]+)<\/string>/)?.[1];
  const password = profile.match(/<key>AuthPassword<\/key>\s*<string>([^<]+)<\/string>/)?.[1];
  expect(identity).toMatch(/^jane\.doe\.[A-Za-z0-9]{25}$/);
  expect(password).toMatch(/^[A-Za-z0-9_]{50}$/);

  const masked = maskUuids(profile)
    .replace(identity!, "jane.doe.<SUFFIX>")
    .replace(password!, "<PASSWORD>");

  const expected = await readFile(join(dir, "fixtures", "eap-mschapv2.mobileconfig"), "utf8");
  expect(masked).toBe(expected);
});

test("generates a Mutual RSA configuration profile", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("Authentication method").selectOption("mutual-rsa");
  await fillCommonFields(page);
  await page.getByLabel("Server certificate authority common name").fill("ca.example.com");
  await page.getByLabel("Certificate bundle password").fill("fixture-password");
  await page
    .locator('input[type="file"][accept="application/x-pkcs12"]')
    .setInputFiles(join(dir, "fixtures", "user.p12"));
  await page
    .locator('input[type="file"][accept="application/x-x509-ca-cert"]')
    .setInputFiles(join(dir, "fixtures", "ca.crt"));

  const { download, profile } = await downloadProfile(page);

  expect(download.suggestedFilename()).toBe("jane.doe.vpn.mobileconfig");
  const expected = await readFile(join(dir, "fixtures", "mutual-rsa.mobileconfig"), "utf8");
  expect(maskUuids(profile)).toBe(expected);
});
