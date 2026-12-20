<script lang="ts">
  import { page } from "$app/state";
  import { onMount } from "svelte";
  import AuthMethodOption from "#lib/AuthMethodOption.svelte";
  import CaCommonName from "#lib/CaCommonNameInput.svelte";
  import CertificateBundlePassword from "#lib/CertificateBundlePasswordInput.svelte";
  import ConnectionName from "#lib/ConnectionNameInput.svelte";
  import DownloadButton from "#lib/DownloadButton.svelte";
  import Footer from "#lib/Footer.svelte";
  import FormHeader from "#lib/FormHeader.svelte";
  import GeneratedCredentials from "#lib/GeneratedCredentials.svelte";
  import ProfileAuthor from "#lib/ProfileAuthorInput.svelte";
  import ProfileIdPrefix from "#lib/ProfileIdPrefixInput.svelte";
  import ResetButton from "#lib/ResetButton.svelte";
  import ServerHost from "#lib/ServerHostInput.svelte";
  import ShareLinkButton from "#lib/ShareLinkButton.svelte";
  import { renderTemplate as renderTemplateEap } from "#lib/templates/profile-eap-mschapv2.ts";
  import { renderTemplate as renderTemplateMutualRsa } from "#lib/templates/profile-mutual-rsa.ts";
  import type {
    AuthMethod,
    AuthMethodId,
    MutualRsaFields,
    ProfileFields,
    VpnProtocol,
    VpnProtocolId
  } from "#lib/types.ts";
  import UploadFile from "#lib/UploadFileInput.svelte";
  import Username from "#lib/UsernameInput.svelte";
  import { downloadFile, readFileAsBase64 } from "#lib/utils/files.ts";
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

  const VPN_PROTOCOL_DEFAULT: VpnProtocolId = "ikev2";
  const AUTH_METHOD_DEFAULT: AuthMethodId = "eap-mschapv2";

  let eapIdentity = $state("");
  let eapPassword = $state("");
  let certificateBundle: FormDataEntryValue | null = $state(null);
  let caCertificate: FormDataEntryValue | null = $state(null);

  let selectedVpnProtocol = $state<VpnProtocolId>(VPN_PROTOCOL_DEFAULT);
  let selectedAuthMethod = $state<AuthMethodId>(AUTH_METHOD_DEFAULT);
  let connectionName = $state("");
  let serverHost = $state("");
  let caCommonName = $state("");
  let profileAuthor = $state("");
  let profileIdPrefix = $state("");

  onMount(() => {
    const appParams = page.url.searchParams;

    selectedVpnProtocol = findOptionId(VPN_PROTOCOLS, appParams.get("proto"), selectedVpnProtocol);
    selectedAuthMethod = findOptionId(AUTH_METHODS, appParams.get("auth"), selectedAuthMethod);
    connectionName = appParams.get("name") ?? connectionName;
    serverHost = appParams.get("server") ?? serverHost;
    caCommonName = appParams.get("cacommonname") ?? caCommonName;
    profileAuthor = appParams.get("author") ?? profileAuthor;
    profileIdPrefix = appParams.get("prefix") ?? profileIdPrefix;

    document.documentElement.dataset.hydrated = "";
  });

  function findOptionId<Id extends string>(
    options: { id: Id }[],
    value: string | null,
    fallback: Id
  ) {
    return options.find((option) => option.id === value)?.id ?? fallback;
  }

  function clearGenerated() {
    eapIdentity = "";
    eapPassword = "";
    certificateBundle = null;
    caCertificate = null;
  }

  function copyShareLink() {
    const queryParamEntries = {
      proto: selectedVpnProtocol,
      auth: selectedAuthMethod,
      name: connectionName,
      server: serverHost,
      cacommonname: caCommonName,
      author: profileAuthor,
      prefix: profileIdPrefix
    };

    const filteredObject = Object.fromEntries(
      Object.entries(queryParamEntries).filter(([, value]) => value)
    );

    const params = new URLSearchParams(filteredObject);

    const siteOrigin = page.url.origin;
    const pathname = page.url.pathname;
    // URLSearchParams encodes blank spaces with "+", instead of "%20"
    const paramsString = params.toString().replaceAll("+", "%20");
    const urlToShare = `${siteOrigin}${pathname}?${paramsString}`;
    navigator.clipboard.writeText(urlToShare);
  }

  function readText(formData: FormData, name: string) {
    const value = formData.get(name);

    if (value instanceof File || value == null) return null;

    return value;
  }

  function readProfileFields(formData: FormData): ProfileFields | null {
    const username = readText(formData, "username");
    const serverHost = readText(formData, "server");
    const connectionName = readText(formData, "connection-name");
    const profileAuthor = readText(formData, "author");
    const profileIdPrefix = readText(formData, "prefix");

    if (
      username === null ||
      serverHost === null ||
      connectionName === null ||
      profileAuthor === null ||
      profileIdPrefix === null
    ) {
      return null;
    }

    return { username, serverHost, connectionName, profileAuthor, profileIdPrefix };
  }

  function readMutualRsaFields(formData: FormData): MutualRsaFields | null {
    const caCommonName = readText(formData, "cacommonname");
    const certificateBundlePassword = readText(formData, "certbundlepassword");

    if (caCommonName === null || certificateBundlePassword === null) return null;

    return { caCommonName, certificateBundlePassword };
  }

  function submitEap(profile: ProfileFields) {
    eapIdentity = createEapIdentity(profile.username);
    eapPassword = createEapPassword();

    downloadFile(renderTemplateEap(profile, eapIdentity, eapPassword), profile.username);
  }

  async function submitMutualRsa(formData: FormData, profile: ProfileFields) {
    const mutualRsa = readMutualRsaFields(formData);

    if (!mutualRsa) return;

    certificateBundle = certificateBundle ?? formData.get("certbundle");
    caCertificate = caCertificate ?? formData.get("cacert");

    if (certificateBundle instanceof File && caCertificate instanceof File) {
      const certificateBundleB64 = await readFileAsBase64(certificateBundle);
      const caCertificateB64 = await readFileAsBase64(caCertificate);

      const configProfile = renderTemplateMutualRsa(
        profile,
        mutualRsa,
        certificateBundleB64,
        caCertificateB64
      );

      downloadFile(configProfile, profile.username);
    }
  }

  async function onSubmit(formData: FormData) {
    const profile = readProfileFields(formData);

    if (!profile || selectedVpnProtocol !== "ikev2") return;

    if (selectedAuthMethod === "eap-mschapv2") {
      submitEap(profile);
    } else if (selectedAuthMethod === "mutual-rsa") {
      await submitMutualRsa(formData, profile);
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
        onSubmit(new FormData(e.currentTarget));
      }}
      onreset={clearGenerated}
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
          <ServerHost bind:serverHost />

          {#if selectedAuthMethod === "mutual-rsa"}
            <CaCommonName bind:caCommonName />
            <UploadFile
              title="User certificate"
              name="certbundle"
              mimeType="application/x-pkcs12"
              description="PKCS #12 certificate bundle (.p12)"
              bind:file={certificateBundle}
            />

            <CertificateBundlePassword />
            <UploadFile
              title="Certificate authority root certificate"
              name="cacert"
              mimeType="application/x-x509-ca-cert"
              description="Certificate file (.crt)"
              bind:file={caCertificate}
            />
          {/if}

          <ProfileAuthor bind:profileAuthor />
          <ProfileIdPrefix bind:profileIdPrefix />

          {#if eapIdentity && eapPassword}
            <hr />
            <GeneratedCredentials {eapIdentity} {eapPassword} />
          {/if}
        </div>

        <div
          class="flex items-center justify-center space-x-4 bg-orange-50 px-4 py-4 text-right sm:px-6"
        >
          <div class="mr-auto">
            <ResetButton />
          </div>
          <ShareLinkButton oncopysharelink={copyShareLink} />
          <DownloadButton />
        </div>
      </div>
    </form>
  </div>
</main>

<Footer />
