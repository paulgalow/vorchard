import { readFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { expect, test } from "@playwright/test";
import {
  base64,
  caCertificate,
  certificateBundle,
  downloadProfile,
  dropFile,
  embeddedData,
  fillCommonFields,
  fillMutualRsaFields,
  fixtureBase64,
  gotoHydrated,
  maskUuids,
  textFile,
  uploadCertificates
} from "./helpers";

const dir = dirname(fileURLToPath(import.meta.url));

test("generates an EAP-MSCHAPv2 configuration profile", async ({ page }) => {
  await gotoHydrated(page, "/");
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
  await gotoHydrated(page, "/");
  await page.getByLabel("Authentication method").selectOption("mutual-rsa");
  await fillCommonFields(page);
  await page.getByLabel("Server certificate authority common name").fill("ca.example.com");
  await page.getByLabel("Certificate bundle password").fill("fixture-password");
  await uploadCertificates(page);

  const { download, profile } = await downloadProfile(page);

  expect(download.suggestedFilename()).toBe("jane.doe.vpn.mobileconfig");
  const expected = await readFile(join(dir, "fixtures", "mutual-rsa.mobileconfig"), "utf8");
  expect(maskUuids(profile)).toBe(expected);
});

test("a re-picked Certificate bundle replaces the first one in the next download", async ({
  page
}) => {
  await gotoHydrated(page, "/");
  await fillMutualRsaFields(page);
  await uploadCertificates(page);
  await downloadProfile(page);

  await page.getByLabel("User certificate").setInputFiles(certificateBundle("bundle-b"));
  const { profile } = await downloadProfile(page);

  expect(embeddedData(profile)).toContain(base64("bundle-b"));
  expect(embeddedData(profile)).not.toContain(await fixtureBase64("user.p12"));
});

test("a re-picked CA certificate replaces the first one in the next download", async ({ page }) => {
  await gotoHydrated(page, "/");
  await fillMutualRsaFields(page);
  await uploadCertificates(page);
  await downloadProfile(page);

  await page
    .getByLabel("Certificate authority root certificate")
    .setInputFiles(caCertificate("ca-b"));
  const { profile } = await downloadProfile(page);

  expect(embeddedData(profile)).toContain(base64("ca-b"));
  expect(embeddedData(profile)).not.toContain(await fixtureBase64("ca.crt"));
});

test("a file picked after a dropped one replaces it", async ({ page }) => {
  await gotoHydrated(page, "/");
  await fillMutualRsaFields(page);
  await dropFile(page, "User certificate", certificateBundle("bundle-dropped"));
  await uploadCertificates(page);

  const { profile } = await downloadProfile(page);

  expect(embeddedData(profile)).toContain(await fixtureBase64("user.p12"));
  expect(embeddedData(profile)).not.toContain(base64("bundle-dropped"));
});

test("a profile can be downloaded with both files only dropped", async ({ page }) => {
  await gotoHydrated(page, "/");
  await fillMutualRsaFields(page);
  await dropFile(page, "User certificate", certificateBundle("bundle-dropped"));
  await dropFile(page, "Certificate authority root certificate", caCertificate("ca-dropped"));

  const { profile } = await downloadProfile(page);

  expect(embeddedData(profile)).toContain(base64("bundle-dropped"));
  expect(embeddedData(profile)).toContain(base64("ca-dropped"));
});

test("the picker stays available and shows the chosen file's name", async ({ page }) => {
  await gotoHydrated(page, "/");
  await fillMutualRsaFields(page);
  await uploadCertificates(page);

  await expect(page.getByLabel("User certificate")).toHaveAccessibleDescription(/user\.p12/);
  await expect(
    page.getByLabel("Certificate authority root certificate")
  ).toHaveAccessibleDescription(/ca\.crt/);

  await page.getByLabel("User certificate").setInputFiles(certificateBundle("bundle-b"));

  await expect(page.getByText("bundle-b.p12")).toBeVisible();
  await expect(page.getByText("user.p12")).toBeHidden();
});

test("a picked file of the wrong type leaves the chosen file in place", async ({ page }) => {
  await gotoHydrated(page, "/");
  await fillMutualRsaFields(page);
  await uploadCertificates(page);

  await page.getByLabel("User certificate").setInputFiles(textFile("not-a-bundle"));

  await expect(page.getByText("user.p12")).toBeVisible();
  const { profile } = await downloadProfile(page);
  expect(embeddedData(profile)).toContain(await fixtureBase64("user.p12"));
});

test("a dropped file of the wrong type leaves the chosen file in place", async ({ page }) => {
  await gotoHydrated(page, "/");
  await fillMutualRsaFields(page);
  await uploadCertificates(page);

  await dropFile(page, "Certificate authority root certificate", textFile("not-a-ca"));

  await expect(page.getByText("ca.crt")).toBeVisible();
  const { profile } = await downloadProfile(page);
  expect(embeddedData(profile)).toContain(await fixtureBase64("ca.crt"));
});

test("a picked file of the wrong type does not satisfy the required check", async ({ page }) => {
  await gotoHydrated(page, "/");
  await fillMutualRsaFields(page);
  await page.getByLabel("User certificate").setInputFiles(textFile("not-a-bundle"));

  await expect(page.getByLabel("User certificate")).toHaveValue("");
});
