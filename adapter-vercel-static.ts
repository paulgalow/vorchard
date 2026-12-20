import { readdir, readFile, rm, writeFile } from "node:fs/promises";
import adapterVercel from "@sveltejs/adapter-vercel";
import type { Adapter } from "@sveltejs/kit";

const OUTPUT = ".vercel/output";
const FUNCTION_SUFFIX = ".func";

interface RouteConfig {
  routes: { dest?: string }[];
}

async function listFunctionPaths() {
  const entries = await readdir(`${OUTPUT}/functions`, { recursive: true });
  const functionDirs = entries.filter((entry) => entry.endsWith(FUNCTION_SUFFIX));

  return new Set(functionDirs.map((entry) => `/${entry.slice(0, -FUNCTION_SUFFIX.length)}`));
}

export default function adapterVercelStatic(): Adapter {
  const vercel = adapterVercel();

  return {
    ...vercel,
    async adapt(builder) {
      await vercel.adapt(builder);

      const functionPaths = await listFunctionPaths();

      await rm(`${OUTPUT}/functions`, { recursive: true, force: true });

      const configPath = `${OUTPUT}/config.json`;
      const config: RouteConfig = JSON.parse(await readFile(configPath, "utf8"));
      config.routes = config.routes.filter(
        (route) => !route.dest || !functionPaths.has(route.dest.split("?")[0])
      );
      await writeFile(configPath, JSON.stringify(config, null, "\t"));
    }
  };
}
