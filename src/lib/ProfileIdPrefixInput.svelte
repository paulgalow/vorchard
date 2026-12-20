<script lang="ts">
  let { profileIdPrefix = $bindable() }: { profileIdPrefix: string } = $props();
</script>

<div>
  <label for="prefix" class="block text-sm font-medium text-gray-700">Profile ID prefix</label>
  <input
    type="text"
    name="prefix"
    id="prefix"
    minlength="3"
    maxlength="50"
    pattern="^([a-z0-9\-._~%]+|\[[a-f0-9:.]+\])$"
    inputmode="text"
    bind:value={profileIdPrefix}
    placeholder="example.com.config.vpn.ipsec"
    data-lpignore="true"
    required
    class="mt-1 block w-full rounded-md border-gray-300 shadow-xs focus:border-orange-500 focus:ring-orange-500 sm:text-sm"
  />
</div>
