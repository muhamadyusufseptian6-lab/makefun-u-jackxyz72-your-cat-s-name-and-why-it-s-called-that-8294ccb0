// Your Cat's Name and Why It's Called That: One Line.
// The entry is one fixed line of plain text: a cat's name and the one
// concrete incident that earned it. No randomness, no clock, no network,
// so every run writes byte-identical output.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const LINE =
  "I named him Bailiff — he seized 3 remotes in 1 night and the neighbours pay the ransom in treats.";

// The kit gate is 1-280 characters, one line, not only whitespace.
// Fail loudly here instead of shipping a line that can never be judged.
if (LINE.length < 1 || LINE.length > 280 || LINE.includes("\n") || LINE.trim().length === 0) {
  throw new Error(`entry line fails the kit gate (length ${LINE.length})`);
}

// The grader sets MAKEFUN_OUTPUT_DIR; local runs fall back to /output.
function resolveOutputDir(): string {
  const fromEnv = process.env.MAKEFUN_OUTPUT_DIR;
  return fromEnv !== undefined && fromEnv !== "" ? fromEnv : "/output";
}

const outDir = resolveOutputDir();
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "entry.txt"), LINE, "utf8");
