import { readFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { expect, type Download, type Page } from "@playwright/test";

const fixtures = join(dirname(fileURLToPath(import.meta.url)), "fixtures");

const UUID = /[0-9A-F]{8}-[0-9A-F]{4}-[0-9A-F]{4}-[0-9A-F]{4}-[0-9A-F]{12}/gi;

export async function readDownload(download: Download): Promise<string> {
  const path = await download.path();

  return readFile(path, "utf8");
}

export function maskUuids(profile: string): string {
  return profile.replaceAll(UUID, "<UUID>");
}

export async function fillCommonFields(page: Page) {
  await page.getByLabel("Username", { exact: true }).fill("jane.doe");
  await page.getByLabel("Connection name").fill("Example Company VPN");
  await page.getByLabel("Server host").fill("vpn.example.com");
  await page.getByLabel("Profile author").fill("Example Company");
  await page.getByLabel("Profile ID prefix").fill("example.com.config.vpn.ipsec");
}

export async function downloadProfile(
  page: Page
): Promise<{ download: Download; profile: string }> {
  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download profile" }).click();
  const download = await downloadPromise;

  return { download, profile: await readDownload(download) };
}

export async function expectFormEmpty(page: Page) {
  for (const label of [
    "Username",
    "Connection name",
    "Server host",
    "Profile author",
    "Profile ID prefix"
  ]) {
    await expect(page.getByLabel(label, { exact: true })).toHaveValue("");
  }

  await expect(page.getByLabel("VPN protocol")).toHaveValue("ikev2");
  await expect(page.getByLabel("Authentication method")).toHaveValue("eap-mschapv2");
}

export async function fillMutualRsaFields(page: Page) {
  await page.getByLabel("Authentication method").selectOption("mutual-rsa");
  await fillCommonFields(page);
  await page.getByLabel("Server certificate authority common name").fill("ca.example.com");
  await page.getByLabel("Certificate bundle password").fill("fixture-password");
}

export function certificateBundle(content: string) {
  return { name: `${content}.p12`, mimeType: "application/x-pkcs12", buffer: Buffer.from(content) };
}

export function caCertificate(content: string) {
  return {
    name: `${content}.crt`,
    mimeType: "application/x-x509-ca-cert",
    buffer: Buffer.from(content)
  };
}

export function base64(content: string) {
  return Buffer.from(content).toString("base64");
}

export async function fixtureFirstLineBase64(name: string) {
  return (await readFile(join(fixtures, name))).toString("base64").slice(0, 70);
}

export async function dropFile(
  page: Page,
  label: string,
  file: { name: string; mimeType: string; buffer: Buffer }
) {
  const dataTransfer = await page.evaluateHandle(
    ({ name, mimeType, content }) => {
      const transfer = new DataTransfer();
      transfer.items.add(new File([content], name, { type: mimeType }));

      return transfer;
    },
    { name: file.name, mimeType: file.mimeType, content: file.buffer.toString() }
  );

  await page.getByLabel(label).dispatchEvent("drop", { dataTransfer });
}

export async function uploadCertificates(page: Page) {
  await page.getByLabel("User certificate").setInputFiles(join(fixtures, "user.p12"));
  await page
    .getByLabel("Certificate authority root certificate")
    .setInputFiles(join(fixtures, "ca.crt"));
}

export async function expectMutualRsaFieldsEmpty(page: Page) {
  await expect(page.getByLabel("Server certificate authority common name")).toHaveValue("");
  await expect(page.getByLabel("Certificate bundle password")).toHaveValue("");
  await expect(page.getByLabel("User certificate")).toHaveValue("");
  await expect(page.getByLabel("Certificate authority root certificate")).toHaveValue("");
  await expect(page.getByText("user.p12")).toBeHidden();
  await expect(page.getByText("ca.crt")).toBeHidden();
}

export async function gotoHydrated(page: Page, url: string) {
  await page.goto(url);
  await page.locator("html[data-hydrated]").waitFor({ state: "attached" });
}
