import { readFile, rm, writeFile } from "node:fs/promises";
import adapterVercel from "@sveltejs/adapter-vercel";
import type { Adapter } from "@sveltejs/kit";

const OUTPUT = ".vercel/output";

interface RouteConfig {
  routes: { dest?: string }[];
}

export default function adapterVercelStatic(): Adapter {
  const vercel = adapterVercel();

  return {
    ...vercel,
    async adapt(builder) {
      await vercel.adapt(builder);

      await rm(`${OUTPUT}/functions`, { recursive: true, force: true });

      const configPath = `${OUTPUT}/config.json`;
      const config: RouteConfig = JSON.parse(await readFile(configPath, "utf8"));
      config.routes = config.routes.filter((route) => !route.dest?.includes("catchall"));
      await writeFile(configPath, JSON.stringify(config, null, "\t"));
    }
  };
}
