import { readdirSync, readFileSync, writeFileSync } from "node:fs";

const name = readdirSync("/input")[0];
const data = readFileSync("/input/" + name);
const n = data.length;
let write = 0;
let read = 0;
let pendingSpace = false;
let lineHasContent = false;

// One in-place pass (write <= read). Content runs (bytes > 32, which
// includes all UTF-8 bytes) and blank runs are consumed by tight inner
// loops; only space/tab are blanks and only LF ends a line, so every
// other byte <= 32 (CR, VT, FF, ...) is ordinary content.
while (read < n) {
  const byte = data[read];
  if (byte > 32) {
    if (pendingSpace) {
      data[write++] = 32;
      pendingSpace = false;
    }
    lineHasContent = true;
    do {
      data[write++] = data[read++];
    } while (read < n && data[read] > 32);
  } else if (byte === 32 || byte === 9) {
    if (lineHasContent) {
      pendingSpace = true;
    }
    do {
      read++;
    } while (read < n && (data[read] === 32 || data[read] === 9));
  } else if (byte === 10) {
    pendingSpace = false;
    lineHasContent = false;
    data[write++] = 10;
    read++;
  } else {
    if (pendingSpace) {
      data[write++] = 32;
      pendingSpace = false;
    }
    lineHasContent = true;
    data[write++] = byte;
    read++;
  }
}

writeFileSync("/output/" + name.slice(0, -3) + ".out", data.subarray(0, write));
