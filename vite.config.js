import { sveltekit } from "@sveltejs/kit/vite";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vitest/config";
import adapter from "./adapter-vercel-static.ts";

export default defineConfig({
  plugins: [
    tailwindcss(),
    sveltekit({
      adapter: adapter(),
      csp: {
        mode: "hash",
        directives: {
          "default-src": ["none"],
          "script-src": ["self"],
          "img-src": ["self", "data:"],
          "style-src": ["self", "unsafe-inline"], // "unsafe-inline" workaround for https://github.com/sveltejs/kit/issues/5215
          "font-src": ["self"],
          "connect-src": ["self"],
          "form-action": ["self"],
          "manifest-src": ["self"],
          "base-uri": ["none"],
          "frame-ancestors": ["none"],
          "media-src": ["none"],
          "object-src": ["none"],
          "worker-src": ["none"],
          "require-trusted-types-for": ["script"],
          "trusted-types": ["svelte-trusted-html"]
        }
      }
    })
  ],
  test: {
    include: ["src/**/*.test.ts"]
  }
});
