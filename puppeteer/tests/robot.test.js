// Runs the robot in a real Chrome, without a window, against a local copy of the practice site.
// Most of the time goes to waiting, so the tests run a few at a time.
import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, before, describe, test } from "node:test";
import { fileURLToPath } from "node:url";
import { grade, readCsv, report } from "../../checks/grade.js";
import { newProfile } from "../bad-day.js";
import { lookUpCalls } from "../look-up.js";
import { NAMES } from "../names.js";
import { readCalls } from "../rules.js";
import { startPracticeSite } from "./practice-server.js";

const ROBOT = fileURLToPath(new URL("../robot.js", import.meta.url));
const answers = readCsv(readFileSync(new URL("../../checks/answers.csv", import.meta.url), "utf8"));
const calls = readCalls(readFileSync(new URL("../../checks/calls.csv", import.meta.url), "utf8"));
const callFrom = (lastDigits) => calls.find((call) => call.phone.endsWith(lastDigits));

let site;
const folders = []; // everything the tests make, deleted at the end
before(async () => { site = await startPracticeSite(); });
after(() => {
  site.stop();
  for (const folder of folders) rmSync(folder, { recursive: true, force: true });
});

async function badDay(...switches) {
  const profile = await newProfile(site.address, switches);
  folders.push(profile);
  return profile;
}

// Runs the command the way a person does. There's always an old results file waiting, to see
// that a failed run never leaves it there.
async function runRobot(...options) {
  const folder = mkdtempSync(join(tmpdir(), "robot-test-"));
  folders.push(folder);
  const out = join(folder, "results.csv");
  writeFileSync(out, "yesterday");
  const { code, log, problem } = await new Promise((done) => {
    execFile(process.execPath, [ROBOT, "--site", site.address, "--out", out, ...options],
      (error, stdout, stderr) => done({ code: error?.code ?? 0, log: stdout, problem: stderr }));
  });
  const results = existsSync(out) ? readFileSync(out, "utf8") : null;
  return { code, log, problem, results, picture: existsSync(join(folder, "failure.png")) };
}

// Runs only the part that looks callers up, with other names or another copy of the site.
function lookUp(lastDigits, { address = site.address, names = NAMES.today, seconds = 3, profile } = {}) {
  const folder = mkdtempSync(join(tmpdir(), "robot-test-"));
  folders.push(folder);
  return lookUpCalls({
    calls: lastDigits.map(callFrom), site: address, names, seconds, profile, show: false,
    picture: join(folder, "failure.png"), onAnswer: () => {},
  });
}

function assertPerfect(run) {
  assert.equal(run.problem, "");
  assert.equal(run.code, 0);
  assert.equal(report(grade(answers, readCsv(run.results))), "18 of 18 right.");
}

describe("the robot", { concurrency: 6 }, () => {
  test("gets all 18 right on a normal day", async () => {
    const run = await runRobot();
    assertPerfect(run);
    assert.match(run.log, /20 calls, 18 callers to look up\./);
    assert.match(run.log, /Done\. 14 clear, \$2960 in all\. 4 for a person to check\./);
    assert.doesNotMatch(run.log, /\(\d{3}\)/, "the log shows no whole phone numbers");
    assert.equal(run.picture, false);
  });

  test("stops after a software update, says what's missing and saves no results", async () => {
    const run = await runRobot("--wait", "3", "--profile", await badDay("look-switch"));
    assert.equal(run.code, 1);
    assert.match(run.problem, /^Stopped, and saved no results\. Waited 3 seconds for the name box \(#name-box\).+picture of the page in .+failure\.png/);
    assert.equal(run.results, null, "yesterday's results are gone");
    assert.equal(run.picture, true);
  });

  test("gets all 18 right again with the new names", async () => {
    assertPerfect(await runRobot("--names", "after-update", "--profile", await badDay("look-switch")));
  });

  // Two callers in a row and one paid by card. All 18 would take over 3 minutes: measure.js does that.
  for (const callers of [["0177", "0125"], ["0121"]]) {
    test(`waits for a slow page (${callers.join(" and ")})`, async () => {
      const found = await lookUp(callers, { seconds: 15, profile: await badDay("slow-switch") });
      assert.deepEqual(found, callers.map((digits) => answers.find((answer) => answer.phone.endsWith(digits))));
    });
  }

  test("stops when the site is down", async () => {
    const run = await runRobot("--site", "http://127.0.0.1:1/");
    assert.equal(run.code, 1);
    assert.match(run.problem, /^Stopped, and saved no results\./);
    assert.equal(run.results, null);
  });

  test("a calls file it can't read never leaves yesterday's results", async () => {
    const run = await runRobot("--calls", ROBOT);
    assert.match(run.problem, /The calls file has to start with/);
    assert.equal(run.results, null);
  });

  test("says what's wrong with an option it doesn't know", async () => {
    assert.match((await runRobot("--names", "tomorrow")).problem, /--names takes one of: today, after-update/);
    assert.match((await runRobot("--wait", "soon")).problem, /--wait takes a number of seconds/);
    assert.match((await runRobot("--sho")).problem, /Unknown option '--sho'/);
  });

  // The dangerous mistake is a wrong answer that looks right. For example: if the list has a new
  // name, "I can't see the list" must never turn into "no job found".
  for (const part of Object.keys(NAMES.today)) {
    test(`stops when it can't find the ${part}`, async () => {
      const names = { ...NAMES.today, [part]: "#renamed" };
      // 0177 has no job, so it ends at the list. 0112 goes through every other part.
      const run = lookUp(["0177", "0112", "0147"], { names, seconds: 2 });
      await assert.rejects(run, (error) => error.message.includes(`for the ${part} (#renamed)`));
    });
  }

  const surprises = [
    ["the list shows fewer jobs than the page says", "app.js",
      (code) => code.replace("replaceChildren(...jobs.map(", "replaceChildren(...jobs.slice(1).map("), "0112", /says 1 jobs, but the list has 0/],
    ["another job opens", "app.js",
      (code) => code.replace("`job?job=${job.number}`", "`job?job=${job.number - 1}`"), "0112", /The wrong job opened/],
    ["the payment has a word the rules don't know", "logic.js",
      (code) => code.replace('payment.paidBy ?? "Not paid yet"', '"Visa"'), "0112", /payment by "Visa"/],
    ["the amount is written another way", "logic.js",
      (code) => code.replace("`$${amount.toFixed(2)}`", "`USD ${amount}`"), "0112", /the amount "USD 169.95"/],
  ];
  for (const [name, file, change, caller, message] of surprises) {
    test(`stops when ${name}`, async (t) => {
      const original = readFileSync(new URL(`../../practice-site/${file}`, import.meta.url), "utf8");
      assert.notEqual(change(original), original, "the change has to change something");
      const changed = await startPracticeSite({ [file]: change });
      t.after(changed.stop);
      await assert.rejects(lookUp([caller], { address: changed.address }), message);
    });
  }
});
