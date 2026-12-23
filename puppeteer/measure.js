// Measures the robot on the three kinds of day and grades every run with the checker.
// How to run it: node measure.js   (about 5 minutes)
// Every run is one line in measured-runs.csv. The table in README.md comes from there.
import { execFile } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { grade, readCsv } from "../checks/grade.js";
import { deleteFolder, newProfile } from "./bad-day.js";

const SITE = "https://brunostuger.com/board/";
const RUNS = 5;
const nextToMe = (path) => fileURLToPath(new URL(path, import.meta.url));
const answers = readCsv(readFileSync(nextToMe("../checks/answers.csv"), "utf8"));

// One run, timed from starting the command until it ends, so opening Chrome counts too.
async function measure(day, switches, names = "today") {
  const profile = await newProfile(SITE, switches);
  const folder = mkdtempSync(join(tmpdir(), "measured-run-"));
  const out = join(folder, "results.csv");
  const start = performance.now();
  const stopped = await new Promise((done) => {
    execFile(process.execPath, [nextToMe("robot.js"), "--site", SITE, "--profile", profile, "--names", names, "--out", out],
      (error, _log, problem) => done(error ? problem.trim() : ""));
  });
  const seconds = (performance.now() - start) / 1000;
  const right = stopped ? 0 : grade(answers, readCsv(readFileSync(out, "utf8"))).right;
  const ended = stopped ? `stopped, saved ${existsSync(out) ? "a file" : "nothing"}` : "finished";
  deleteFolder(profile);
  deleteFolder(folder);
  if (stopped) console.log(`${day}: ${stopped}`);
  return { day, names, seconds, right, ended };
}

const runs = [];
const times = (count, run) => Array.from({ length: count }, run);

// These go one at a time, so nothing slows them down.
for (let run = 0; run < RUNS; run += 1) runs.push(await measure("normal", []));
for (let run = 0; run < RUNS; run += 1) runs.push(await measure("new look, repaired", ["look-switch"], "after-update"));
// These mostly wait for the page, so they can all go at the same time.
runs.push(...await Promise.all([
  ...times(RUNS, () => measure("new look", ["look-switch"])),
  ...times(RUNS, () => measure("slow page", ["slow-switch"])),
]));

const lines = runs.map(({ day, names, seconds, right, ended }) => `"${day}",${names},${seconds.toFixed(1)},${right},"${ended}"`);
writeFileSync(nextToMe("measured-runs.csv"), ["day,names,seconds,right out of 18,how it ended", ...lines, ""].join("\n"));

for (const day of new Set(runs.map((run) => run.day))) {
  const ofThisDay = runs.filter((run) => run.day === day);
  const seconds = ofThisDay.map((run) => run.seconds).sort((a, b) => a - b);
  const middle = seconds[Math.floor(seconds.length / 2)];
  const right = [...new Set(ofThisDay.map((run) => run.right))].join(" or ");
  console.log(`${day}: ${right} of 18 right, middle ${middle.toFixed(1)} s (${seconds[0].toFixed(1)} to ${seconds.at(-1).toFixed(1)})`);
}
