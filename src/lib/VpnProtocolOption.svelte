<script lang="ts">
  import type { VpnProtocol, VpnProtocolId } from "#lib/types.ts";

  let {
    VPN_PROTOCOLS,
    selectedVpnProtocol = $bindable()
  }: { VPN_PROTOCOLS: VpnProtocol[]; selectedVpnProtocol: VpnProtocolId } = $props();
</script>

<div class="w-1/2">
  <label for="vpn-protocol" class="block truncate text-sm font-medium text-gray-700"
    >VPN protocol</label
  >
  <select
    name="vpn-protocol"
    id="vpn-protocol"
    bind:value={selectedVpnProtocol}
    class="mt-1 block w-full rounded-md border-gray-300 shadow-xs focus:border-orange-500 focus:ring-orange-500 sm:text-sm"
  >
    {#each VPN_PROTOCOLS as protocol (protocol.id)}
      <option value={protocol.id} disabled={protocol.status !== "supported"}>{protocol.name}</option
      >
    {/each}
  </select>
</div>
