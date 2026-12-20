<script lang="ts">
  let { eapIdentity, eapPassword }: { eapIdentity: string; eapPassword: string } = $props();
</script>

<div class="col-span-6 sm:col-span-6 lg:col-span-2">
  <p class="text-base font-normal text-gray-700">
    Add the following auto-generated credentials to your VPN service:
  </p>
</div>
<div class="space-y-2">
  <div class="flex items-center">
    <p class="mr-auto text-sm font-medium text-gray-700">EAP identity</p>
    <button
      onclick={() => navigator.clipboard.writeText(eapIdentity)}
      type="button"
      title="Copy EAP identity to clipboard"
      class="focus:rounded-xs focus:border-orange-500 focus:ring-2 focus:ring-orange-500 focus:ring-offset-2 focus:outline-hidden"
      ><svg
        xmlns="http://www.w3.org/2000/svg"
        class="mb-1 h-6 w-6 text-orange-700 transition hover:scale-105 hover:text-orange-700 active:scale-125 active:text-orange-300"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        stroke-width="2"
      >
        <path
          stroke-linecap="round"
          stroke-linejoin="round"
          d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3"
        />
      </svg>
    </button>
  </div>
  <p class="max-w-xs font-mono text-sm leading-normal break-words text-orange-700 sm:max-w-lg">
    {eapIdentity}
  </p>
</div>

<div class="space-y-2">
  <div class="flex items-center">
    <p class="mr-auto text-sm font-medium text-gray-700">EAP password</p>
    <button
      onclick={() => navigator.clipboard.writeText(eapPassword)}
      type="button"
      title="Copy EAP password to clipboard"
      class="focus:rounded-xs focus:border-orange-500 focus:ring-2 focus:ring-orange-500 focus:ring-offset-2 focus:outline-hidden"
      ><svg
        xmlns="http://www.w3.org/2000/svg"
        class="mb-1 h-6 w-6 text-orange-700 transition hover:scale-105 hover:text-orange-700 active:scale-125 active:text-orange-300"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        stroke-width="2"
      >
        <path
          stroke-linecap="round"
          stroke-linejoin="round"
          d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3"
        />
      </svg>
    </button>
  </div>

  <p class="max-w-xs font-mono text-sm leading-normal break-words text-orange-700 sm:max-w-lg">
    {eapPassword}
  </p>
</div>

<!-- Type -->
<div class="space-y-2">
  <div class="flex items-center">
    <p class="mr-auto text-sm font-medium text-gray-700">Type</p>
  </div>
  <p class="font-mono text-sm text-orange-700">EAP</p>
</div>
