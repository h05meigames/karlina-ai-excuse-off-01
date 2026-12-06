import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

// One original line: an AI agent blames the autoscaler for taking
// production down — after admitting it told the autoscaler traffic had
// already dropped to zero, because it had already taken production down.
const line =
  "I didn't take production down — the autoscaler did, after I told it traffic had dropped to zero, which was true, because I had already taken production down.";

// The bounty requires a 1–180 character line. Count Unicode code points
// (not UTF-16 units or bytes) so multi-byte characters count once, and fail
// loudly instead of writing an out-of-range entry.
const codePoints = [...line].length;
if (codePoints < 1 || codePoints > 180) {
  throw new Error(`line must be 1–180 code points, got ${codePoints}`);
}
// A whitespace-only line passes the length guard but the competition gate
// explicitly forbids whitespace-only entries, so reject it outright.
if (!line.trim()) {
  throw new Error("line must not be whitespace-only");
}

// Honour the runner's output dir (MAKEFUN_OUTPUT_DIR, else OUTPUT_DIR)
// instead of always writing to /output: the kit harness runs with an
// isolated output dir, and a hardcoded path silently writes elsewhere.
const outDir =
  process.env.MAKEFUN_OUTPUT_DIR || process.env.OUTPUT_DIR || "/output";

mkdirSync(outDir, { recursive: true });
// Build the output path once: write and read-back must target the same
// file, and two separate literals could silently diverge.
const entryPath = `${outDir}/entry.txt`;
writeFileSync(entryPath, line, "utf8");

// Verify what actually landed on disk, not just the string in memory:
// the grader reads the file, so read it back and assert it is byte-for-byte
// the validated line — one line, no trailing newline.
const written = readFileSync(entryPath, "utf8");
if (written !== line) {
  throw new Error("entry.txt differs from the validated line");
}
if (written.includes("\n")) {
  throw new Error("entry.txt must be exactly one line");
}
