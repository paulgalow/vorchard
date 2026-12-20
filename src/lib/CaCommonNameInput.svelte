<script lang="ts">
  let { caCommonName = $bindable() }: { caCommonName: string } = $props();
</script>

<div>
  <label for="cacommonname" class="block text-sm font-medium text-gray-700"
    >Server certificate authority common name</label
  >
  <input
    type="text"
    name="cacommonname"
    id="cacommonname"
    minlength="1"
    maxlength="200"
    pattern="[\w.-]*"
    inputmode="text"
    bind:value={caCommonName}
    placeholder="ca.example.com"
    data-lpignore="true"
    required
    class="mt-1 block w-full rounded-md border-gray-300 shadow-xs focus:border-orange-500 focus:ring-orange-500 sm:text-sm"
  />
</div>
