// Tests for the checker: it has to pass a perfect file and catch every kind of mistake.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { grade, readCsv, report } from "../checks/grade.js";

const ANSWERS_FILE = fileURLToPath(new URL("../checks/answers.csv", import.meta.url));
const CHECKER = fileURLToPath(new URL("../checks/check.js", import.meta.url));
const perfect = readFileSync(ANSWERS_FILE, "utf8");
const answers = readCsv(perfect);

// Changes one piece of a perfect file, and grades it.
function gradeWith(before, after) {
  assert.ok(perfect.includes(before), `the answer sheet has no "${before}"`);
  return grade(answers, readCsv(perfect.replace(before, after)));
}

test("a perfect file gets 18 of 18", () => {
  const graded = grade(answers, readCsv(perfect));
  assert.deepEqual([graded.right, graded.total, graded.perfect], [18, 18, true]);
  assert.equal(report(graded), "18 of 18 right.");
});

test("the order of the rows doesn't matter", () => {
  assert.equal(grade(answers, answers.toReversed()).perfect, true);
});

test("each kind of mistake is caught and explained", () => {
  const cases = [
    ["a wrong amount", "0112,completed,165,", "0112,completed,170,", /should be completed, amount 165\. The file says completed, amount 170\./],
    ["cents instead of whole dollars", "0112,completed,165,", "0112,completed,169.95,", /amount 169\.95/],
    ["no amount", "0112,completed,165,", "0112,completed,,", /The file says completed\./],
    ["a dollar sign in the amount", "0112,completed,165,", "0112,completed,$165,", /amount \$165/],
    ["completed when it was canceled", "0125,canceled,0,", "0125,completed,170,", /should be canceled/],
    ["a guess on an unclear call", "0144,person,,unknown status", "0144,completed,75,", /should be person \(unknown status\)/],
    ["the wrong reason", "0107,person,,paid but no amount", "0107,person,,unknown status", /should be person \(paid but no amount\)/],
    ["no reason", "0177,person,,no job found", "0177,person,,", /The file says person\./],
    ["an amount next to an unclear call", "0177,person,,no job found", "0177,person,0,no job found", /person, amount 0/],
    ["a caller left out", "(213) 555-0191,completed,640,\n", "", /\(213\) 555-0191: missing\./],
  ];
  for (const [name, before, after, message] of cases) {
    const graded = gradeWith(before, after);
    assert.equal(graded.right, 17, name);
    assert.equal(graded.perfect, false, name);
    assert.equal(graded.mistakes.length, 1, name);
    assert.match(graded.mistakes[0], message, name);
  }
});

test("a repeat caller listed twice is a mistake, even with the right answer", () => {
  const graded = gradeWith("(213) 555-0112,completed,165,\n", "(213) 555-0112,completed,165,\n(213) 555-0112,completed,165,\n");
  assert.equal(graded.right, 17);
  assert.match(graded.mistakes[0], /listed 2 times/);
});

test("a caller who isn't on the list is a mistake, even when the 18 are right", () => {
  const extra = { phone: "(323) 555-0182", result: "completed", amount: "90", reason: "" };
  const graded = grade(answers, [...answers, extra]);
  assert.equal(graded.right, 18);
  assert.equal(graded.perfect, false);
  assert.match(graded.mistakes[0], /\(323\) 555-0182: not on the list of calls/);
});

test("the same table written another way still counts", () => {
  const quoted = perfect.replace(/^.+$/gm, (line) => line.split(",").map((value) => `"${value}"`).join(","));
  const windows = `\uFEFF${quoted.replaceAll("\n", "\r\n")}\r\n`;
  const withZeros = perfect.replace("completed,165,", "completed,165.00,");
  for (const text of [quoted, windows, withZeros, perfect.trimEnd()]) {
    assert.equal(grade(answers, readCsv(text)).perfect, true);
  }
});

test("a file in the wrong shape gets a clear message", () => {
  assert.throws(() => readCsv(""), /The first line has to be: phone,result,amount,reason/);
  assert.throws(() => readCsv("phone,amount\n1,2"), /The first line has to be/);
  assert.throws(() => readCsv("phone,result,amount,reason\n(213) 555-0112,completed,1,250,"), /Row 1 has 5 values, not 4/);
  assert.throws(() => readCsv('phone,result,amount,reason\n"(213) 555-0112,completed,165,'), /never closed/);
});

test("the command passes a perfect file, and fails a wrong, a missing and no file", (t) => {
  const folder = mkdtempSync(join(tmpdir(), "checker-"));
  t.after(() => rmSync(folder, { recursive: true }));
  const wrong = join(folder, "wrong.csv");
  writeFileSync(wrong, perfect.replace("completed,165,", "completed,164,"));
  const run = (...files) => spawnSync(process.execPath, [CHECKER, ...files], { encoding: "utf8" });

  const good = run(ANSWERS_FILE);
  assert.deepEqual([good.status, good.stdout], [0, "18 of 18 right.\n"]);
  const bad = run(wrong);
  assert.equal(bad.status, 1);
  assert.match(bad.stdout, /^17 of 18 right\.\n {2}\(213\) 555-0112: should be completed, amount 165/);
  const missing = run(join(folder, "nothing.csv"));
  assert.deepEqual([missing.status, missing.stdout], [1, ""]);
  assert.match(missing.stderr, /There's no file at/);
  const none = run();
  assert.equal(none.status, 1);
  assert.match(none.stderr, /Say which file to check/);
});
