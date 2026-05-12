import { rmSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(fileURLToPath(new URL("..", import.meta.url)));

function rmQuiet(target) {
  try {
    if (existsSync(target)) rmSync(target, { recursive: true, force: true });
  } catch {
    /* ignore */
  }
}

rmQuiet(resolve(root, ".next"));
rmQuiet(resolve(root, "node_modules", ".cache"));

if (process.env.WSL_DISTRO_NAME) {
  rmQuiet("/tmp/finwise-next-dev");
}
