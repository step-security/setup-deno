import { import_core } from "./src-BKLdP3Nw.mjs";
import { saveCache } from "./cache-CcsMCtnj.mjs";
import "./tslib-DL9u4tx0.mjs";
import process from "node:process";

//#region src/post.ts
async function main() {
	try {
		await saveCache();
	} catch (err) {
		import_core.setFailed(err instanceof Error ? err : String(err));
		process.exit();
	}
}
main();

//#endregion