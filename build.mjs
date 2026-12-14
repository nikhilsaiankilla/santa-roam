import { build } from "esbuild";
import { gzipSync } from "node:zlib";
const result = await build({
  entryPoints: ["src/index.ts"],
  bundle: true,
  minify: true,
  format: "iife",
  target: "es2020",
  outfile: "dist/santa-roam.js",
  write: false,
});
const bytes = result.outputFiles[0].contents;
console.log(gzipSync(bytes).length, "bytes gzip");
if (gzipSync(bytes).length >= 35000) throw Error("Bundle exceeds budget");
import { mkdirSync, writeFileSync } from "node:fs";
mkdirSync("dist", { recursive: true });
writeFileSync("dist/santa-roam.js", bytes);
