import process from "node:process";
import { f as __toESM, n as require_core } from "./src-168cefc0.mjs";
import { n as saveCache } from "./cache-011d8147.mjs";
// src/post.ts
var import_core = /* @__PURE__ */ __toESM(require_core(), 1);
async function main() {
	try {
		await saveCache();
	} catch (err) {
		import_core.setFailed(err instanceof Error ? err : String(err));
		process.exit();
	}
}
main();
export {};
