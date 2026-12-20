<script lang="ts">
  let { profileAuthor = $bindable() }: { profileAuthor: string } = $props();
</script>

<div>
  <label for="author" class="block text-sm font-medium text-gray-700">Profile author</label>
  <input
    type="text"
    name="author"
    id="author"
    minlength="1"
    maxlength="100"
    pattern={`^[\\p{L}\\d\\-.?_!\\s]*$`}
    inputmode="text"
    bind:value={profileAuthor}
    placeholder="Example Company"
    data-lpignore="true"
    required
    class="mt-1 block w-full rounded-md border-gray-300 shadow-xs focus:border-orange-500 focus:ring-orange-500 sm:text-sm"
  />
</div>
