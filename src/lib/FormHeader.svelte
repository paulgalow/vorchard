<script lang="ts">
  import Logo from "#lib/Logo.svelte";

  let { SITE_NAME, SITE_DESCRIPTION }: { SITE_NAME: string; SITE_DESCRIPTION: string } = $props();
</script>

<div>
  <div class="inline-flex items-center justify-center pt-1">
    <Logo className="block h-10 w-10 mr-3" />
    <h1 class="text-3xl font-semibold text-green-700">
      {SITE_NAME}
    </h1>
  </div>
  <p class="mt-1 text-base font-normal text-green-900">
    {SITE_DESCRIPTION}
  </p>
</div>
