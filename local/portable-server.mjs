// SPDX-License-Identifier: MIT
import { serveLocal } from "./local/serve-local.mjs";
import path from "node:path";
import { access } from "node:fs/promises";

const at = name => path.join(import.meta.dirname, name);
process.stdin.resume();
process.stdin.on("end", () => process.exit(0));
process.stdin.on("error", () => process.exit(0));
for (const file of ["site/index.html", "site/_android/unkernel.wasm", "image/android.erofs"]) await access(at(file));
for (const port of [18497, 0]) {
	try {
		const server = await serveLocal({ port, site: at("site"), image: at("image/android.erofs"), sets: at("sets") });
		console.log(server.address().port);
		break;
	} catch (e) {
		if (!port || !["EADDRINUSE", "EACCES"].includes(e.code)) throw e;
	}
}
