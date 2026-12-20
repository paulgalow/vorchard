import { expect, test } from "@playwright/test";
import {
  caCertificate,
  certificateBundle,
  downloadProfile,
  dropFile,
  expectFormEmpty,
  expectMutualRsaFieldsEmpty,
  fillCommonFields,
  fillMutualRsaFields,
  gotoHydrated,
  uploadCertificates
} from "./helpers";

test.use({ permissions: ["clipboard-read", "clipboard-write"] });

test("share link round-trips the non-secret fields", async ({ page }) => {
  await gotoHydrated(page, "/");
  await page.getByLabel("Authentication method").selectOption("mutual-rsa");
  await fillCommonFields(page);
  await page.getByLabel("Server certificate authority common name").fill("ca.example.com");
  await page.getByLabel("Certificate bundle password").fill("fixture-password");

  await page.getByRole("button", { name: "Copy URL" }).click();
  const link = await page.evaluate(() => navigator.clipboard.readText());

  const url = new URL(link);
  expect(Object.fromEntries(url.searchParams)).toEqual({
    proto: "ikev2",
    auth: "mutual-rsa",
    name: "Example Company VPN",
    server: "vpn.example.com",
    cacommonname: "ca.example.com",
    author: "Example Company",
    prefix: "example.com.config.vpn.ipsec"
  });
  expect(link).not.toContain("fixture-password");
  expect(link).not.toContain("jane.doe");

  await gotoHydrated(page, link);

  await expect(page.getByLabel("Authentication method")).toHaveValue("mutual-rsa");
  await expect(page.getByLabel("Connection name")).toHaveValue("Example Company VPN");
  await expect(page.getByLabel("Server host")).toHaveValue("vpn.example.com");
  await expect(page.getByLabel("Server certificate authority common name")).toHaveValue(
    "ca.example.com"
  );
  await expect(page.getByLabel("Profile author")).toHaveValue("Example Company");
  await expect(page.getByLabel("Profile ID prefix")).toHaveValue("example.com.config.vpn.ipsec");
  await expect(page.getByLabel("Username", { exact: true })).toHaveValue("");
  await expect(page.getByLabel("Certificate bundle password")).toHaveValue("");
});

test("share link of an EAP-MSCHAPv2 form contains no generated credentials", async ({ page }) => {
  await gotoHydrated(page, "/");
  await fillCommonFields(page);
  const { profile } = await downloadProfile(page);
  const password = profile.match(/<key>AuthPassword<\/key>\s*<string>([^<]+)<\/string>/)![1];

  await page.getByRole("button", { name: "Copy URL" }).click();
  const link = await page.evaluate(() => navigator.clipboard.readText());

  expect(link).not.toContain(password);
});

test("reset clears every field and the generated credentials", async ({ page }) => {
  await gotoHydrated(page, "/");
  await fillCommonFields(page);
  await downloadProfile(page);
  await expect(page.getByText("auto-generated credentials")).toBeVisible();

  await page.getByRole("button", { name: "Delete entries and start from scratch" }).click();

  await expectFormEmpty(page);
  await expect(page.getByText("auto-generated credentials")).toBeHidden();
});

test("reset clears every Mutual RSA field and both uploaded files", async ({ page }) => {
  await gotoHydrated(page, "/");
  await page.getByLabel("Authentication method").selectOption("mutual-rsa");
  await fillCommonFields(page);
  await page.getByLabel("Server certificate authority common name").fill("ca.example.com");
  await page.getByLabel("Certificate bundle password").fill("fixture-password");
  await uploadCertificates(page);
  await downloadProfile(page);

  await page.getByRole("button", { name: "Delete entries and start from scratch" }).click();

  await expectFormEmpty(page);
  await page.getByLabel("Authentication method").selectOption("mutual-rsa");
  await expectMutualRsaFieldsEmpty(page);
});

test("reset clears dropped files", async ({ page }) => {
  await gotoHydrated(page, "/");
  await fillMutualRsaFields(page);
  await dropFile(page, "User certificate", certificateBundle("bundle-dropped"));
  await dropFile(page, "Certificate authority root certificate", caCertificate("ca-dropped"));

  await page.getByRole("button", { name: "Delete entries and start from scratch" }).click();

  await page.getByLabel("Authentication method").selectOption("mutual-rsa");
  await expectMutualRsaFieldsEmpty(page);
});

test("reset also clears fields pre-filled from a share link", async ({ page }) => {
  await gotoHydrated(
    page,
    "/?auth=mutual-rsa&name=Example%20Company%20VPN&server=vpn.example.com&cacommonname=ca.example.com&author=Example%20Company&prefix=example.com.config.vpn.ipsec"
  );
  await expect(page.getByLabel("Server host")).toHaveValue("vpn.example.com");

  await page.getByRole("button", { name: "Delete entries and start from scratch" }).click();

  await expectFormEmpty(page);
});

test("generated credentials are labelled EAP identity and EAP password", async ({ page }) => {
  await gotoHydrated(page, "/");
  await fillCommonFields(page);
  await downloadProfile(page);

  await expect(page.getByText("EAP identity", { exact: true })).toBeVisible();
  await expect(page.getByText("EAP password", { exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Copy EAP identity to clipboard" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Copy EAP password to clipboard" })).toBeVisible();
  await expect(page.getByText("Identifier", { exact: true })).toBeHidden();
  await expect(page.getByText("Pre-Shared Key")).toBeHidden();
});
