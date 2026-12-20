<script lang="ts">
  import type { AuthMethod, AuthMethodId } from "#lib/types.ts";

  let {
    AUTH_METHODS,
    selectedAuthMethod = $bindable()
  }: { AUTH_METHODS: AuthMethod[]; selectedAuthMethod: AuthMethodId } = $props();
</script>

<div class="w-1/2">
  <label for="auth-method" class="block truncate text-sm font-medium text-gray-700"
    >Authentication method</label
  >
  <select
    name="auth-method"
    id="auth-method"
    bind:value={selectedAuthMethod}
    class="mt-1 block w-full rounded-md border-gray-300 shadow-xs focus:border-orange-500 focus:ring-orange-500 sm:text-sm"
  >
    {#each AUTH_METHODS as method (method.id)}
      <option value={method.id} disabled={method.status !== "supported"}>{method.name}</option>
    {/each}
  </select>
</div>
