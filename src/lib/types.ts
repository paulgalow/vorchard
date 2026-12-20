type SupportStatus = "supported" | "unsupported";

interface SelectOption<Id extends string> {
  name: string;
  id: Id;
  status: SupportStatus;
}

type VpnProtocolId = "ikev2" | "wireguard";

type AuthMethodId = "eap-mschapv2" | "mutual-rsa";

type VpnProtocol = SelectOption<VpnProtocolId>;

type AuthMethod = SelectOption<AuthMethodId>;

interface ProfileFields {
  username: string;
  serverHost: string;
  connectionName: string;
  profileAuthor: string;
  profileIdPrefix: string;
}

interface MutualRsaFields {
  caCommonName: string;
  certificateBundlePassword: string;
}

export type {
  AuthMethod,
  AuthMethodId,
  MutualRsaFields,
  ProfileFields,
  VpnProtocol,
  VpnProtocolId
};
