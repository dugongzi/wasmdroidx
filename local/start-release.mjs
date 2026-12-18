// SPDX-License-Identifier: MIT
import { serveLocal } from "./local/serve-local.mjs";
import path from "node:path";
const port = Number(process.env.PORT || 8497);
const at = name => path.join(import.meta.dirname, name);
const server = await serveLocal({ port, site: at("site"), image: at("image/android.erofs"), sets: at("sets") });
console.log("http://127.0.0.1:" + server.address().port + "/");
