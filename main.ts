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
//   node main.ts --verify   # check the bundled image without copying it
//
// The copy is byte for byte, so the two grading runs cannot disagree: they
// write the same bytes every time, with no network, no randomness and
// nothing that depends on the clock.
//
// Before copying, the program validates the bundled image against the
// gate's limits (JPEG magic, at most 1 MiB, at most 1024 by 1024 pixels,
// read from the JPEG start-of-frame header), and after copying it checks
// the result again, so a truncated or swapped file fails loudly instead
// of handing the grader a broken image.

import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readFileSync,
  statSync,
} from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const MAX_BYTES = 1024 * 1024;
const MAX_DIMENSION = 1024;

const here = dirname(fileURLToPath(import.meta.url));
const source = resolve(here, "entry.png");
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const target = join(outDir, "entry.png");
const verifyOnly = process.argv.includes("--verify");

function fail(message: string): never {
  console.error(message);
  process.exit(1);
}

// Read the width and height out of a JPEG's first start-of-frame segment
// (SOF0/SOF1/SOF2). Returns null when the bytes are not a parseable JPEG.
function jpegDimensions(bytes: Buffer): { width: number; height: number } | null {
  if (bytes.length < 4 || bytes[0] !== 0xff || bytes[1] !== 0xd8) return null;
  let offset = 2;
  while (offset + 9 <= bytes.length) {
    if (bytes[offset] !== 0xff) return null;
    const marker = bytes[offset + 1];
    // Standalone markers carry no length field; skip past them.
    if (marker === 0xd8 || marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) {
      offset += 2;
      continue;
    }
    const length = bytes.readUInt16BE(offset + 2);
    if (length < 2 || offset + 2 + length > bytes.length) return null;
    // SOF0, SOF1, SOF2: precision byte, then height, then width (big-endian).
    if (marker === 0xc0 || marker === 0xc1 || marker === 0xc2) {
      return {
        height: bytes.readUInt16BE(offset + 5),
        width: bytes.readUInt16BE(offset + 7),
      };
    }
    if (marker === 0xda) return null; // start of scan: no SOF found before it
    offset += 2 + length;
  }
  return null;
}

// Validate one image file against the sealed gate's limits. `label` is
// only used in error messages so source and copy failures stay distinct.
function validateImage(path: string, label: string): { width: number; height: number } {
  const bytes = readFileSync(path);
  if (bytes.length > MAX_BYTES) {
    fail(`${label} is ${bytes.length} bytes, over the 1 MiB gate limit: ${path}`);
  }
  const dimensions = jpegDimensions(bytes);
  if (dimensions === null) {
    fail(`${label} is not a parseable JPEG (expected ffd8ff magic and a start-of-frame segment): ${path}`);
  }
  if (dimensions.width > MAX_DIMENSION || dimensions.height > MAX_DIMENSION) {
    fail(
      `${label} is ${dimensions.width}x${dimensions.height}, over the 1024x1024 gate limit: ${path}`,
    );
  }
  return dimensions;
}

if (!existsSync(source)) {
  fail(`bundled image is missing: ${source}`);
}

// Guard the source before anything is copied.
const { width, height } = validateImage(source, "bundled image");

if (verifyOnly) {
  console.log(
    `verified ${source} (${statSync(source).size} bytes, JPEG ${width}x${height}, within gate limits)`,
  );
  process.exit(0);
}

mkdirSync(outDir, { recursive: true });
copyFileSync(source, target);

// A copy that silently came out short would hand the grader a broken
// image, so check the result before reporting success: the copy must be
// exactly as long as the bundled file, and still a valid JPEG of the
// same dimensions.
const expected = statSync(source).size;
const bytes = statSync(target).size;
if (bytes !== expected) {
  fail(`copy is incomplete: ${target} is ${bytes} bytes, expected ${expected}`);
}
const copied = validateImage(target, "copied image");
if (copied.width !== width || copied.height !== height) {
  fail(`copy dimensions changed: ${target} is ${copied.width}x${copied.height}, expected ${width}x${height}`);
}

console.log(`wrote ${target} (${bytes} bytes, JPEG ${width}x${height})`);
