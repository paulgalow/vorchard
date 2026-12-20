import adapter from "@sveltejs/adapter-auto";
import tailwindcss from "@tailwindcss/vite";
import { sveltekit } from "@sveltejs/kit/vite";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [
    tailwindcss(),
    sveltekit({
      adapter: adapter(),
      csp: {
        directives: {
          "default-src": ["none"],
          "script-src": ["strict-dynamic"],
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
          // "require-trusted-types-for": ["'script'"], // Currently does not work when deployed to Vercel
        },
      },
    }),
  ],
  test: {
    include: ["src/**/*.test.ts"],
  },
});
