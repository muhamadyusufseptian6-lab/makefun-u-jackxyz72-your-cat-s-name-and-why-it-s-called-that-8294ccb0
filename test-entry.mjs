// TDD-lite test for the cat-name entry (kit gate, before main.ts exists).
// Checks: entry.txt is 1-280 chars, a single line, non-blank, and
// byte-identical across two runs with different output dirs.
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const ENTRY = new URL("./main.ts", import.meta.url).pathname;
const failures = [];

function runOnce() {
  const dir = mkdtempSync(join(tmpdir(), "cats-name-"));
  const r = spawnSync(process.execPath, [ENTRY], {
    env: { ...process.env, MAKEFUN_OUTPUT_DIR: dir },
    encoding: "utf8",
  });
  if (r.status !== 0) {
    failures.push(`main.ts exited ${r.status}: ${(r.stderr || "").slice(0, 200)}`);
    rmSync(dir, { recursive: true, force: true });
    return null;
  }
  const text = readFileSync(join(dir, "entry.txt"), "utf8");
  rmSync(dir, { recursive: true, force: true });
  return text;
}

const a = runOnce();
const b = runOnce();
if (a === null || b === null) {
  console.log("FAIL: main.ts did not produce entry.txt");
} else {
  if (a !== b) failures.push("nondeterministic: two runs differ");
  if (a.length < 1 || a.length > 280)
    failures.push(`length ${a.length} outside 1-280`);
  if (a.includes("\n")) failures.push("entry is not a single line");
  if (a.trim().length === 0) failures.push("entry is blank");
  if (!/^[A-Z]/.test(a)) failures.push("entry does not start with a capital");
  console.log(`entry (${a.length} chars, ${Buffer.byteLength(a, "utf8")} bytes): ${a}`);
}

if (failures.length > 0) {
  console.log("FAILURES:");
  for (const f of failures) console.log(` - ${f}`);
  process.exit(1);
}
console.log("ALL TESTS PASS");
