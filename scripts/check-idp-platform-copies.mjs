#!/usr/bin/env node
// `src/idpPlatform/` is the IDP platform code (trace spans, ECS reads, span
// Feedback) bound for `@uipath/uipath-typescript`. Until it lands there, every
// widget package that reads a Flow `ProcessedDocument` carries a copy; this
// fails when the copies differ, so a fix lands in all of them. Zero deps.

import { readFile, readdir } from "node:fs/promises";
import { join, relative } from "node:path";

const COPIES = [
  "packages/validation-station/src/idpPlatform",
  "packages/classification-station/src/idpPlatform",
];

async function files(dir) {
  const out = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...(await files(full)));
    else if (entry.isFile()) out.push(full);
  }
  return out;
}

async function snapshot(root) {
  const map = new Map();
  for (const file of await files(root)) {
    map.set(relative(root, file), await readFile(file, "utf8"));
  }
  return map;
}

const [reference, ...others] = COPIES;
const expected = await snapshot(reference);
const problems = [];

for (const copy of others) {
  const actual = await snapshot(copy);
  for (const [path, content] of expected) {
    if (!actual.has(path)) problems.push(`${copy}/${path} is missing`);
    else if (actual.get(path) !== content) {
      problems.push(`${copy}/${path} differs from ${reference}/${path}`);
    }
  }
  for (const path of actual.keys()) {
    if (!expected.has(path)) {
      problems.push(`${copy}/${path} has no counterpart in ${reference}`);
    }
  }
}

if (problems.length > 0) {
  console.error("idpPlatform copies have drifted:");
  for (const problem of problems) console.error(`  - ${problem}`);
  console.error(`Edit one copy, then copy it over the others.`);
  process.exit(1);
}
console.log(
  `idpPlatform: ${COPIES.length} copies, ${expected.size} files, identical.`,
);
