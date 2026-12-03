// Late Line, Big Laugh — make.fun entry
// Writes one original one-line excuse for being late to work to
// /output/entry.txt (or $MAKEFUN_OUTPUT), enforcing the bounty gate:
// UTF-8 text, 1 to 140 characters, a single line, not only whitespace,
// no trailing newline.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";

// The entry line, written fresh for this bounty. The joke: every external
// excuse is exhausted (early start, green lights) and the only explanation
// left is the speaker's own gift for lateness.
const LINE =
  "I left early, hit every green light, and still showed up late \u2014 at this point it's not traffic, it's talent.";

// The gate, as published in the kit's RULES.txt / competition.yaml.
const MAX_CHARS = 140;
const MIN_CHARS = 1;

function fail(message: string): never {
  console.error(`gate failed: ${message}`);
  process.exit(1);
}

function validate(line: string): void {
  // Count characters as code points, so astral-plane characters count once.
  const length = [...line].length;
  if (length < MIN_CHARS) fail("entry is empty");
  if (length > MAX_CHARS) {
    fail(`entry is ${length} characters, over the ${MAX_CHARS} limit`);
  }
  if (line.trim().length === 0) fail("entry is only whitespace");
  if (/[\r\n]/.test(line)) fail("entry must be a single line");
  // No control characters other than none are expected; keep the text clean.
  // eslint-disable-next-line no-control-regex
  if (/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/.test(line)) {
    fail("entry contains control characters");
  }
}

function resolveOutputPath(): string {
  const override = process.env.MAKEFUN_OUTPUT;
  if (override) {
    // MAKEFUN_OUTPUT may name the output file itself or its directory.
    return override.endsWith(".txt") ? resolve(override) : resolve(join(override, "entry.txt"));
  }
  return "/output/entry.txt";
}

function main(): void {
  validate(LINE);
  const outPath = resolveOutputPath();
  mkdirSync(dirname(outPath), { recursive: true });
  // Write exactly the line: no trailing newline, UTF-8.
  writeFileSync(outPath, LINE, "utf8");
  // Read back and re-validate the bytes on disk, so a write that silently
  // changed the text (encoding, newline, truncation) fails loudly here
  // instead of shipping a gated-out entry.
  const roundTripped = readFileSync(outPath, "utf8");
  if (roundTripped !== LINE) fail("written file does not match the entry line");
  validate(roundTripped);
  console.log(`wrote ${outPath} (${[...LINE].length} chars)`);
}

main();
