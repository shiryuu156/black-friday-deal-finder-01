// DealHound's hand-in (Node 22, standard library only): the site is this
// directory's app/ folder — plain static files a browser opens at
// app/index.html (ES modules, CSS, no build step), its 29 deals held in its
// own data.js, nothing it runs, styles or shows loaded over the network, each
// deal linking out to its store. This program copies app/ and screenshots/
// from beside this file to /output and writes /output/dossier.json, the
// summary the judge reads (your screenshots, the first load's files and
// bytes, and your source), with the vendored make.fun library. Leave
// vendor/makefun-frontend.ts as it is: the scorer requires dossier.json to be
// byte for byte what its own copy writes.
//
// Serve it locally with `node serve.ts`, then open http://localhost:8080.
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const here = fileURLToPath(new URL(".", import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const appDir = join(here, "app");
const shotsDir = join(here, "screenshots");

// The gate's own caps, so a bad hand-in fails here instead of at the server:
// at most 4 screenshots, each at most 256 KiB; app/ at most 993 files and
// directories and 16 MiB in all.
function countEntries(dir) {
  let files = 0;
  let bytes = 0;
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    const st = statSync(path);
    files += 1;
    if (st.isDirectory()) {
      const sub = countEntries(path);
      files += sub.files;
      bytes += sub.bytes;
    } else {
      bytes += st.size;
    }
  }
  return { files, bytes };
}

const appSize = countEntries(appDir);
if (appSize.files > 993) throw new Error(`app/ has ${appSize.files} entries, over the 993 cap`);
if (appSize.bytes > 16777216) throw new Error(`app/ is ${appSize.bytes} bytes, over the 16 MiB cap`);

const shotNames = existsSync(shotsDir) ? readdirSync(shotsDir).filter((n) => !n.startsWith(".")) : [];
if (shotNames.length < 3 || shotNames.length > 4) {
  throw new Error(`screenshots/ holds ${shotNames.length} images, need 3 or 4`);
}
for (const name of shotNames) {
  const size = statSync(join(shotsDir, name)).size;
  if (size > 262144) throw new Error(`screenshots/${name} is ${size} bytes, over the 256 KiB cap`);
}

mkdirSync(out, { recursive: true });
cpSync(appDir, join(out, "app"), { recursive: true });
mkdirSync(join(out, "screenshots"), { recursive: true });
if (existsSync(shotsDir)) cpSync(shotsDir, join(out, "screenshots"), { recursive: true });

// The scorer's own caps (reference/gate.json): only text_max_bytes shapes the
// bytes; the others refuse an entry the scorer would refuse.
writeFileSync(
  join(out, "dossier.json"),
  buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);

// Say what was handed in, so a failed run is visible instead of silent.
const dossierBytes = statSync(join(out, "dossier.json")).size;
console.log(
  `DealHound handed in: ${appSize.files} app entries, ${shotNames.length} screenshots, dossier.json ${dossierBytes} bytes`,
);
