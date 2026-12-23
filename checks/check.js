// Grades a robot's results file against the answer sheet, so nobody grades by eye.
// How to run it:  node checks/check.js path/to/results.csv
// It ends with exit code 0 when everything is right and 1 when anything is wrong.
import { readFileSync } from "node:fs";

const COLUMNS = ["phone", "result", "amount", "reason"];

// Reads a CSV file (a table saved as plain text) into one object per row. Programs write CSV in
// slightly different ways, so it takes values in quotes, Windows line endings and the invisible
// mark (BOM) some programs put at the start.
export function readCsv(text) {
  const rows = [[""]];
  let inQuotes = false;
  for (const letter of text.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n")) {
    const row = rows.at(-1);
    if (letter === '"') {
      // Two quotes in a row inside quotes mean one real quote mark. Our values never have one,
      // so every quote mark only opens or closes a value.
      inQuotes = !inQuotes;
    } else if (letter === "," && !inQuotes) {
      row.push("");
    } else if (letter === "\n" && !inQuotes) {
      rows.push([""]);
    } else {
      row[row.length - 1] += letter;
    }
  }
  if (inQuotes) throw new Error("A quote mark is never closed.");

  const [names, ...values] = rows
    .map((row) => row.map((value) => value.trim()))
    .filter((row) => row.some((value) => value !== ""));
  if (names?.join() !== COLUMNS.join()) {
    throw new Error(`The first line has to be: ${COLUMNS.join()}`);
  }
  return values.map((row, index) => {
    if (row.length !== COLUMNS.length) {
      throw new Error(`Row ${index + 1} has ${row.length} values, not ${COLUMNS.length}: ${row.join()}`);
    }
    return Object.fromEntries(COLUMNS.map((name, place) => [name, row[place]]));
  });
}

// "completed, amount 165" or "person (two jobs that day)", for the messages.
function inWords({ result, amount, reason }) {
  return `${result || "nothing"}${amount && `, amount ${amount}`}${reason && ` (${reason})`}`;
}

// 165 and 165.00 are the same money. Anything that isn't a plain number stays as it is written.
function sameAmount(one, other) {
  const plain = /^\d+(\.\d+)?$/;
  if (plain.test(one) && plain.test(other)) return Number(one) === Number(other);
  return one === other;
}

// Compares the two lists. Every caller has to be there exactly once, with the same result,
// the same amount and the same reason.
export function grade(answers, results) {
  const mistakes = [];
  let right = 0;
  for (const answer of answers) {
    const found = results.filter((result) => result.phone === answer.phone);
    if (found.length === 0) {
      mistakes.push(`${answer.phone}: missing.`);
    } else if (found.length > 1) {
      mistakes.push(`${answer.phone}: listed ${found.length} times. Repeat callers count once.`);
    } else if (
      found[0].result === answer.result &&
      sameAmount(found[0].amount, answer.amount) &&
      found[0].reason === answer.reason
    ) {
      right += 1;
    } else {
      mistakes.push(`${answer.phone}: should be ${inWords(answer)}. The file says ${inWords(found[0])}.`);
    }
  }
  const known = new Set(answers.map((answer) => answer.phone));
  for (const { phone } of results) {
    if (!known.has(phone)) mistakes.push(`${phone || "A row with no phone"}: not on the list of calls.`);
  }
  return { right, total: answers.length, mistakes, perfect: mistakes.length === 0 };
}

export function report({ right, total, mistakes }) {
  return [`${right} of ${total} right.`, ...mistakes.map((mistake) => `  ${mistake}`)].join("\n");
}

// This part only runs when someone starts the file by hand, not when the tests load it.
if (import.meta.main) {
  const path = process.argv[2];
  try {
    if (!path) throw new Error("Say which file to check: node checks/check.js results.csv");
    const answers = readCsv(readFileSync(new URL("answers.csv", import.meta.url), "utf8"));
    const graded = grade(answers, readCsv(readFileSync(path, "utf8")));
    console.log(report(graded));
    process.exitCode = graded.perfect ? 0 : 1;
  } catch (error) {
    console.error(error.code === "ENOENT" ? `There's no file at ${path}` : error.message);
    process.exitCode = 1;
  }
}
