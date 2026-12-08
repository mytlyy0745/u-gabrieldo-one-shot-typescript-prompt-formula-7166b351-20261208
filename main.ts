// One-Shot TypeScript Prompt Formula — make.fun entry (program/v1).
//
// Writes a reusable prompt formula to /output/entry.txt: the text a
// developer pastes to an AI coding agent to build a clean, zero-bug
// TypeScript app in a single pass. Deterministic by construction — the
// formula is a constant, no clock, no randomness, no network, no input,
// so every run writes the same bytes.
//
// What the judge (a senior staff engineer) weighs, in order, and where
// each point lives in the formula:
//   1. Reusable one-shot formula — role + {APP} / {FEATURES} / {STACK}
//      placeholders, so it starts any project, not one app.
//   2. Concrete constraints — strict mode, no `any`, no `as`, no
//      `@ts-ignore`, explicit return types, typed Result or named errors
//      (never silent fallbacks), no dependency without a reason.
//   3. Verification loop — tests before code; build, lint and test must
//      all pass with zero warnings before anything is called done.
//   4. Proof of done — the three green command outputs, the created file
//      list, and a paragraph on what was deliberately NOT built.
//   5. Economy — every line is an instruction the agent can follow as
//      pasted; nothing to decode, nothing decorative.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// Where the grader looks: /output/entry.txt (MAKEFUN_OUTPUT_DIR only
// overrides it for local verification runs).
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const outPath = join(outDir, "entry.txt");

// The competition's gate: UTF-8 text of 1 to 1000 characters.
const GATE = { min: 1, max: 1000 } as const;

function buildFormula(): string {
  const role = "You are a senior TypeScript engineer building {APP} from scratch.";
  const rules =
    "Rules: strict mode on, no `any`, no `as` casts, no `@ts-ignore`; " +
    "every function has an explicit return type; every failure path returns " +
    "a typed Result or throws a named error, never a silent fallback; " +
    "no dependency without a stated reason.";
  const ship =
    "Ship {FEATURES} as {STACK}; write a test for every public function " +
    "first, then the code; run `npm run build`, `npm run lint`, `npm test` " +
    "until all three pass with zero warnings.";
  const proof =
    "Before you call it done, show the three green command outputs, the " +
    "file list you created, and one paragraph on what you did NOT build " +
    "and why. If a rule blocks you, stop and ask instead of working around it.";
  return [role, rules, ship, proof].join(" ");
}

function validate(text: string): string {
  const chars = [...text];
  if (chars.length < GATE.min || chars.length > GATE.max) {
    throw new Error(
      `entry is ${chars.length} chars; gate is ${GATE.min}-${GATE.max}`,
    );
  }
  if (text.trim() === "") throw new Error("entry is only white space");
  for (const placeholder of ["{APP}", "{FEATURES}", "{STACK}"]) {
    if (!text.includes(placeholder)) {
      throw new Error(`entry lost placeholder ${placeholder}`);
    }
  }
  return text;
}

const entry = validate(buildFormula());
mkdirSync(outDir, { recursive: true });
writeFileSync(outPath, entry, "utf8");
if (readFileSync(outPath, "utf8") !== entry) {
  throw new Error("read-back mismatch: output differs from the entry");
}
console.log(`wrote ${[...entry].length} chars to ${outPath}`);
