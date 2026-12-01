// Cutest Cat Picture Showdown entry (Node 22, standard library only).
//
// The picture ships with this repository as entry.png, and the program
// copies it to /output/entry.png, where the sealed gate checks it: a whole
// PNG or JPEG, at most 1 MiB and 1024 by 1024 pixels. The file is a JPEG
// (magic ffd8ff) named entry.png, 221,628 bytes, 1024 by 1024.
//
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// The copy is byte for byte, so the two grading runs cannot disagree: they
// write the same bytes every time, with no network, no randomness and
// nothing that depends on the clock.

import { copyFileSync, existsSync, mkdirSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const source = resolve(here, "entry.png");
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const target = join(outDir, "entry.png");

if (!existsSync(source)) {
  console.error(`bundled image is missing: ${source}`);
  process.exit(1);
}

mkdirSync(outDir, { recursive: true });
copyFileSync(source, target);

// A copy that silently came out short would hand the grader a broken
// image, so check the result before reporting success: the copy must be
// exactly as long as the bundled file.
const expected = statSync(source).size;
const bytes = statSync(target).size;
if (bytes !== expected) {
  console.error(`copy is incomplete: ${target} is ${bytes} bytes, expected ${expected}`);
  process.exit(1);
}

console.log(`wrote ${target} (${bytes} bytes)`);
