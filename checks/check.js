// Grades a robot's results file against the answer sheet, so nobody grades by eye.
// How to run it:  node checks/check.js path/to/results.csv
// It ends with exit code 0 when everything is right and 1 when anything is wrong.
import { readFileSync } from "node:fs";
import { grade, readCsv, report } from "./grade.js";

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
