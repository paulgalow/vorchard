<script lang="ts">
  let { serverHost = $bindable() }: { serverHost: string } = $props();
</script>

<div>
  <label for="server" class="block text-sm font-medium text-gray-700">Server host</label>
  <input
    type="text"
    name="server"
    id="server"
    minlength="3"
    maxlength="50"
    pattern="^([a-z0-9\-._~%]+|\[[a-f0-9:.]+\])$"
    inputmode="text"
    bind:value={serverHost}
    data-lpignore="true"
    placeholder="vpn.example.com"
    required
    class="mt-1 block w-full rounded-md border-gray-300 shadow-xs focus:border-orange-500 focus:ring-orange-500 sm:text-sm"
  />
</div>
