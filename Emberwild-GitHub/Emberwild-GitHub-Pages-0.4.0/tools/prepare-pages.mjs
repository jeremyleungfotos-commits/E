import { copyFile, stat, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = fileURLToPath(new URL("../", import.meta.url));
const outputDirectory = resolve(projectRoot, "dist");
const indexFile = resolve(outputDirectory, "index.html");

const indexInfo = await stat(indexFile);
if (!indexInfo.isFile()) {
  throw new Error("dist/index.html fehlt. Führe zuerst den Produktions-Build aus.");
}

await Promise.all([
  copyFile(indexFile, resolve(outputDirectory, "404.html")),
  writeFile(resolve(outputDirectory, ".nojekyll"), "", "utf8"),
]);

console.log("GitHub-Pages-Ausgabe vorbereitet: dist/index.html, dist/404.html und dist/.nojekyll");
