<script lang="ts">
  let {
    VPN_PROTOCOLS,
    selectedVpnProtocol = $bindable(),
  }: { VPN_PROTOCOLS: VpnProtocol[]; selectedVpnProtocol: string } = $props();
</script>

<div class="w-1/2">
  <label
    for="vpn-protocol"
    class="block text-sm font-medium text-gray-700 truncate">VPN protocol</label
  >
  <select
    name="vpn-protocol"
    id="vpn-protocol"
    bind:value={selectedVpnProtocol}
    class="mt-1 focus:ring-orange-500 focus:border-orange-500 block w-full shadow-xs sm:text-sm border-gray-300 rounded-md"
  >
    {#each VPN_PROTOCOLS as protocol (protocol.id)}
      <option value={protocol.id} disabled={protocol.status !== "supported"}
        >{protocol.name}</option
      >
    {/each}
  </select>
</div>
