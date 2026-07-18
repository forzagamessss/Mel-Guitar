import { cp, mkdir, rm } from "node:fs/promises";
import { resolve } from "node:path";

const root = resolve(".");
const output = resolve(root, "www");

await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });

for (const entry of ["index.html", "style.css", "script.js", "struns", "mell"]) {
  await cp(resolve(root, entry), resolve(output, entry), { recursive: true });
}

console.log("Web assets copied to www/");
