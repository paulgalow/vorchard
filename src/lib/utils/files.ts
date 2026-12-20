function downloadFile(data: string, name: string) {
  // Create blob from data
  const blob = new Blob([data], { type: "octet-stream" });
  const href = URL.createObjectURL(blob);

  // Create link element to trigger download
  const a = Object.assign(document.createElement("a"), {
    href,
    style: "display: none",
    download: name + ".vpn.mobileconfig"
  });

  // Trigger click to download file
  a.click();
  // Revoke URL to purge it from memory
  URL.revokeObjectURL(href);
}

async function readFileAsBase64(file: File): Promise<string> {
  const bytes = new Uint8Array(await file.arrayBuffer());

  return btoa(Array.from(bytes, (byte) => String.fromCharCode(byte)).join(""));
}

export { downloadFile, readFileAsBase64 };
