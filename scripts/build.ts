import { build } from "tsdown";
import { join } from "node:path";
import { rmSync } from "node:fs";

try {
  rmSync(join(import.meta.dirname!, "../dist"), { recursive: true, force: true });
} catch {}

await build({
  entry: {
    main: "src/main.ts",
    post: "src/post.ts",
  },
  target: "node24",
  platform: "node",
  format: "esm",
  fixedExtension: true,
  noExternal: [/.*/],
});
