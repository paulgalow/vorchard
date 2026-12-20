<!-- Upload PKCS #12 user certificate (.p12) -->
<script lang="ts">
  let {
    title,
    name,
    mimeType,
    description,
    file = $bindable()
  }: {
    title: string;
    name: string;
    mimeType: string;
    description: string;
    file: File | null;
  } = $props();

  let highlight = $state(false);

  function handleDragOver(e: DragEvent) {
    e.preventDefault();
    e.stopPropagation();
    highlight = true;

    if (!e.dataTransfer) return;
    e.dataTransfer.dropEffect = "copy";
  }

  function handleDrop(e: DragEvent) {
    e.preventDefault();
    e.stopPropagation();
    highlight = false;

    if (!e.dataTransfer) return;
    chooseFile(e.dataTransfer.files);
  }

  function handleChange(e: Event & { currentTarget: HTMLInputElement }) {
    const input = e.currentTarget;
    const accepted = input.files !== null && chooseFile(input.files);

    if (!accepted) input.value = "";
  }

  function chooseFile(files: FileList) {
    const chosen = files[0];

    if (!chosen) return false;

    if (mimeType !== chosen.type) {
      // TODO: Replace alert with toast
      alert("Wrong file type. Please try again");

      return false;
    }

    file = chosen;

    return true;
  }

  function handleDragEnter(e: DragEvent) {
    e.preventDefault();
    e.stopPropagation();
    highlight = true;
  }

  function handleDragLeave(e: DragEvent) {
    e.preventDefault();
    e.stopPropagation();
    highlight = false;
  }
</script>

<div>
  <label for={name} class="block text-sm font-medium text-gray-700">
    {title}
  </label>
  <div
    role="presentation"
    ondragenter={handleDragEnter}
    ondragover={handleDragOver}
    ondragleave={handleDragLeave}
    ondrop={handleDrop}
    class="mt-1 flex justify-center {highlight &&
      `border-orange-600 bg-orange-50`} rounded-md border-2 border-dashed border-gray-300 px-6 pt-5 pb-6"
  >
    <div class="space-y-1 text-center">
      <svg
        xmlns="http://www.w3.org/2000/svg"
        class="mx-auto mb-2 h-9 w-9 {file ? 'text-green-700' : 'text-gray-400'}"
        fill="none"
        viewBox="0 0 24 24"
        stroke-width="1.5"
        stroke="currentColor"
        aria-hidden="true"
      >
        <path
          stroke-linecap="round"
          stroke-linejoin="round"
          d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m6.75 12l-3-3m0 0l-3 3m3-3v6m-1.5-15H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z"
        />
      </svg>

      <div class="flex text-sm text-gray-600">
        <label
          for={name}
          class="relative cursor-pointer rounded-md font-medium text-orange-600 focus-within:ring-2 focus-within:ring-orange-500 focus-within:ring-offset-2 focus-within:outline-hidden hover:text-orange-500"
        >
          <span>Upload a file</span>
          <input
            id={name}
            {name}
            type="file"
            accept={mimeType}
            class="sr-only"
            required={!file}
            aria-describedby="{name}-chosen {name}-description"
            onchange={handleChange}
          />
        </label>
        <p class="pl-1">or drag and drop</p>
      </div>
      {#if file}
        <p id="{name}-chosen" class="text-sm font-medium text-gray-900">{file.name}</p>
      {/if}
      <p id="{name}-description" class="text-xs text-gray-500">{description}</p>
    </div>
  </div>
</div>
