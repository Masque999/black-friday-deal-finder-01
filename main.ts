// True Friday — the hand-in program.
//
// Node 22, standard library only. It takes the static site in app/ and
// the screenshots in screenshots/ from beside this file, copies both into
// the output directory, and writes dossier.json with the kit's vendored
// make.fun library, which is what the scorer reads. vendor/ stays exactly
// as the kit shipped it.
//
// The output directory is MAKEFUN_OUTPUT_DIR when set, /output otherwise
// (the grader sets it). Nothing here deletes anything: the grader mounts
// /output fresh, and wiping it from inside the program has broken a
// submission before.

import { cpSync, existsSync, mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const rootDir = dirname(fileURLToPath(import.meta.url));
const outDir = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? "/output");

for (const needed of ["app", "screenshots"]) {
  if (!existsSync(join(rootDir, needed))) {
    throw new Error(`${needed}/ is missing next to main.ts — nothing to hand in`);
  }
}

mkdirSync(outDir, { recursive: true });
for (const folder of ["app", "screenshots"]) {
  cpSync(join(rootDir, folder), join(outDir, folder), { recursive: true });
}

// How many files the site itself ships (dossier.json counts them too, but
// a wrong number here means the copy above went wrong — fail loudly).
const appFiles = readdirSync(join(rootDir, "app"));
if (appFiles.length < 4) {
  throw new Error(`app/ only has ${appFiles.length} files — expected index.html, style.css, data.js and main.js`);
}

const dossier = await buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
});

writeFileSync(join(outDir, "dossier.json"), dossier);
console.log(
  `True Friday: ${readdirSync(join(rootDir, "screenshots")).length} screenshots, ` +
    `dossier ${dossier.length} bytes -> ${join(outDir, "dossier.json")}`,
);
