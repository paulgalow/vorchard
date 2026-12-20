<script lang="ts">
  import { page } from "$app/state";
  import { onMount, tick } from "svelte";
  import AuthMethodOption from "#lib/AuthMethodOption.svelte";
  import CaCommonName from "#lib/CaCommonNameInput.svelte";
  import CertBundlePassword from "#lib/CertBundlePasswordInput.svelte";
  import ConnectionName from "#lib/ConnectionNameInput.svelte";
  import CopyUrlButton from "#lib/CopyUrlButton.svelte";
  import DownloadButton from "#lib/DownloadButton.svelte";
  import Footer from "#lib/Footer.svelte";
  import FormHeader from "#lib/FormHeader.svelte";
  import GeneratedCredentials from "#lib/GeneratedCredentials.svelte";
  import ProfileAuthor from "#lib/ProfileAuthorInput.svelte";
  import ProfileIdPrefix from "#lib/ProfileIdPrefixInput.svelte";
  import ResetButton from "#lib/ResetButton.svelte";
  import ServerHost from "#lib/ServerHostInput.svelte";
  import { renderTemplate as renderTemplateEap } from "#lib/templates/profile-eap-mschapv2.ts";
  import { renderTemplate as renderTemplateMutualRsa } from "#lib/templates/profile-mutual-rsa.ts";
  import type { AuthMethod, VpnProtocol } from "#lib/types.ts";
  import UploadFile from "#lib/UploadFileInput.svelte";
  import Username from "#lib/UsernameInput.svelte";
  import { downloadFile, readFile } from "#lib/utils/files.ts";
  import { createEapIdentity, createEapPassword } from "#lib/utils/strings.ts";
  import VpnProtocolOption from "#lib/VpnProtocolOption.svelte";

  const SITE_NAME = "Vorchard";
  const SITE_DESCRIPTION = "Create VPN configuration profiles for iOS, iPadOS and macOS devices";

  const VPN_PROTOCOLS: VpnProtocol[] = [
    { name: "IPsec IKEv2", id: "ikev2", status: "supported" },
    { name: "WireGuard", id: "wireguard", status: "unsupported" }
  ];

  const AUTH_METHODS: AuthMethod[] = [
    { name: "EAP-MSCHAPv2", id: "eap-mschapv2", status: "supported" },
    { name: "Mutual RSA", id: "mutual-rsa", status: "supported" }
  ];

  let formEl: HTMLFormElement | undefined = $state();
  let eapIdentity = $state("");
  let eapPassword = $state("");
  let certBundle: FormDataEntryValue | null = $state(null);
  let caCert: FormDataEntryValue | null = $state(null);

  let selectedVpnProtocol = $state("ikev2");
  let selectedAuthMethod = $state("eap-mschapv2");
  let connectionName = $state("");
  let server = $state("");
  let caCommonName = $state("");
  let author = $state("");
  let idPrefix = $state("");

  onMount(() => {
    const appParams = page.url.searchParams;

    selectedVpnProtocol = appParams.get("proto") ?? selectedVpnProtocol;
    selectedAuthMethod = appParams.get("auth") ?? selectedAuthMethod;
    connectionName = appParams.get("name") ?? connectionName;
    server = appParams.get("server") ?? server;
    caCommonName = appParams.get("cacommonname") ?? caCommonName;
    author = appParams.get("author") ?? author;
    idPrefix = appParams.get("prefix") ?? idPrefix;
  });

  async function resetForm() {
    formEl?.reset();
    await tick();
    eapIdentity = "";
    eapPassword = "";
    selectedVpnProtocol = "ikev2";
    selectedAuthMethod = "eap-mschapv2";
    connectionName = "";
    server = "";
    caCommonName = "";
    author = "";
    idPrefix = "";
    certBundle = null;
    caCert = null;
  }

  function copyUrl() {
    const queryParamEntries = {
      proto: selectedVpnProtocol,
      auth: selectedAuthMethod,
      name: connectionName,
      server,
      cacommonname: caCommonName,
      author,
      prefix: idPrefix
    };

    // Create new object containing all query params that have a truthy value
    const filteredObject = Object.fromEntries(
      Object.entries(queryParamEntries).filter(([key, value]) => value)
    );

    const params = new URLSearchParams(filteredObject);

    const siteOrigin = page.url.origin;
    const pathname = page.url.pathname;
    // URLSearchParams encodes blank spaces with "+", instead of "%20"
    const paramsString = params.toString().replaceAll("+", "%20");
    const urlToShare = `${siteOrigin}${pathname}?${paramsString}`;
    navigator.clipboard.writeText(urlToShare);
  }

  function getTexts(formData: FormData, names: string[]) {
    const values: string[] = [];

    for (const name of names) {
      const value = formData.get(name);

      if (value instanceof File || value == null) return null;

      values.push(value);
    }

    return values;
  }

  function submitEap(fields: string[]) {
    const [username, server, connectionName, author, idPrefix] = fields;

    eapIdentity = createEapIdentity(username);
    eapPassword = createEapPassword({});

    const configProfile = renderTemplateEap(
      username,
      eapIdentity,
      eapPassword,
      server,
      connectionName,
      author,
      idPrefix
    );

    downloadFile(configProfile, username);
  }

  async function submitMutualRsa(formData: FormData, fields: string[]) {
    const [username, server, connectionName, author, idPrefix] = fields;
    const extraFields = getTexts(formData, ["cacommonname", "certbundlepassword"]);

    if (!extraFields) return;

    const [caCommonName, certBundlePassword] = extraFields;

    certBundle = certBundle ?? formData.get("certbundle");
    caCert = caCert ?? formData.get("cacert");

    if (certBundle instanceof File && caCert instanceof File) {
      const certBundleData = await readFile(certBundle);
      const caCertData = await readFile(caCert);
      const certBundleB64 = window.btoa(certBundleData);
      const caCertB64 = window.btoa(caCertData);

      const configProfile = renderTemplateMutualRsa(
        username,
        certBundlePassword,
        certBundleB64,
        caCertB64,
        server,
        connectionName,
        caCommonName,
        author,
        idPrefix
      );

      downloadFile(configProfile, username);
    }
  }

  async function onSubmit(e: SubmitEvent) {
    // SAFETY: the submit event is dispatched by the form element that owns this handler.
    const formData = new FormData(<HTMLFormElement>e.target);

    const fields = getTexts(formData, [
      "username",
      "server",
      "connection-name",
      "author",
      "prefix"
    ]);

    if (!fields || selectedVpnProtocol !== "ikev2") return;

    if (selectedAuthMethod === "eap-mschapv2") {
      submitEap(fields);
    } else if (selectedAuthMethod === "mutual-rsa") {
      await submitMutualRsa(formData, fields);
    }
  }
</script>

<svelte:head>
  <title>{SITE_NAME} | {SITE_DESCRIPTION}</title>
</svelte:head>

<main class="flex justify-center">
  <div class="max-w-xl pt-8">
    <form
      onsubmit={(e) => {
        e.preventDefault();
        onSubmit(e);
      }}
      bind:this={formEl}
      method="post"
    >
      <div class="overflow-hidden rounded-md shadow-md">
        <div class="space-y-6 bg-white px-4 py-5 sm:p-6">
          <FormHeader {SITE_NAME} {SITE_DESCRIPTION} />

          <Username />

          <div class="flex items-center justify-between space-x-2 sm:space-x-7">
            <VpnProtocolOption {VPN_PROTOCOLS} bind:selectedVpnProtocol />
            <AuthMethodOption {AUTH_METHODS} bind:selectedAuthMethod />
          </div>

          <ConnectionName bind:connectionName />
          <ServerHost bind:server />

          {#if selectedAuthMethod === "mutual-rsa"}
            <CaCommonName bind:caCommonName />
            <UploadFile
              title="User certificate"
              name="certbundle"
              mimeType="application/x-pkcs12"
              description="PKCS #12 certificate bundle (.p12)"
              bind:file={certBundle}
            />

            <CertBundlePassword />
            <UploadFile
              title="Certificate authority root certificate"
              name="cacert"
              mimeType="application/x-x509-ca-cert"
              description="Certificate file (.crt)"
              bind:file={caCert}
            />
          {/if}

          <ProfileAuthor bind:author />
          <ProfileIdPrefix bind:idPrefix />

          {#if eapIdentity && eapPassword}
            <hr />
            <GeneratedCredentials {eapIdentity} {eapPassword} />
          {/if}
        </div>

        <div
          class="flex items-center justify-center space-x-4 bg-orange-50 px-4 py-4 text-right sm:px-6"
        >
          <div class="mr-auto">
            <ResetButton onresetform={resetForm} />
          </div>
          <CopyUrlButton oncopyurl={copyUrl} />
          <DownloadButton />
        </div>
      </div>
    </form>
  </div>
</main>

<Footer />
