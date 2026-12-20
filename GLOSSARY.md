# Vorchard

Vorchard creates VPN **Configuration profiles** for iOS, iPadOS and macOS devices, entirely in the browser.

## Language

### Profiles

**Configuration profile**:
The `.mobileconfig` file Vorchard produces for one **Username**, configuring a VPN connection on an Apple device.
_Avoid_: Profile file, config, mobileconfig

**VPN protocol**:
The tunnel protocol a **Configuration profile** sets up. IKEv2 is supported; WireGuard is listed but unsupported.
_Avoid_: Proto, VPN type

**Auth method**:
How the device authenticates to the **Server host** under a **VPN protocol**: either **EAP-MSCHAPv2** or **Mutual RSA**.
_Avoid_: Authentication type, auth

**Connection name**:
The name the device shows for the VPN connection.

**Server host**:
The hostname or address of the VPN server the device connects to.
_Avoid_: Server, endpoint, remote address

**Profile author**:
The organization shown as the creator of a **Configuration profile**.
_Avoid_: Organization, author

**Profile ID prefix**:
A reverse-DNS string that starts the identifier of every **Configuration profile**, e.g. `example.com.config.vpn.ipsec`.
_Avoid_: Prefix, bundle ID

**Username**:
The person a **Configuration profile** is for. It appears in the profile's description and identifier and starts the **EAP identity**.
_Avoid_: User, account

### EAP-MSCHAPv2

**EAP-MSCHAPv2**:
An **Auth method** where the device signs in with an **EAP identity** and **EAP password** that Vorchard generates.

**EAP identity**:
The **Username** followed by a random suffix, which the VPN server must be set up to accept.
_Avoid_: Identifier, auth name

**EAP password**:
The random password generated alongside an **EAP identity**.
_Avoid_: Pre-shared key, PSK, auth password

### Mutual RSA

**Mutual RSA**:
An **Auth method** where the device and server authenticate each other with certificates.

**Certificate bundle**:
A PKCS#12 file containing the device's certificate and private key, protected by a **Certificate bundle password**.
_Avoid_: Cert bundle, p12, user certificate

**Certificate bundle password**:
The password that unlocks a **Certificate bundle**.

**CA certificate**:
The certificate of the authority that signed the server's certificate, which the device trusts.
_Avoid_: Root certificate

**CA common name**:
The common name of the **CA certificate**, which the device checks the server's certificate against.
_Avoid_: CA CN

### Sharing

**Share link**:
A URL that pre-fills the form with the non-secret fields of a **Configuration profile**.
_Avoid_: Copy URL, preset link, permalink
