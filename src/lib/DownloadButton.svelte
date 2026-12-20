<script lang="ts">
  let { title = "Download profile" }: { title?: string } = $props();
</script>

<button
  type="submit"
  class="inline-flex justify-center rounded-md border border-transparent bg-orange-600 px-4 py-2 text-sm font-medium text-white shadow-xs hover:bg-orange-700 focus:ring-2 focus:ring-orange-500 focus:ring-offset-2 focus:outline-hidden"
  {title}
>
  <svg
    xmlns="http://www.w3.org/2000/svg"
    class="h-5 w-5 sm:mr-1"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    stroke-width="2"
  >
    <path
      stroke-linecap="round"
      stroke-linejoin="round"
      d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
    />
  </svg>
  <span class="hidden sm:ml-1 sm:block">{title}</span>
</button>
