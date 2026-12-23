// Tests for the practice site: its rules, its made-up data, its pages and its settings. The most
// important one works out the 18 answers again from the site's jobs and compares them with the
// answer sheet.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { readCsv } from "../checks/grade.js";
import { JOBS } from "../practice-site/jobs-data.js";
import {
  COLUMNS, NEW_COLUMNS, NEW_NAMES, countLine, findByNumber, findByPhone, money, paymentWords, readPhone,
  rightPassword, slowSeconds,
} from "../practice-site/logic.js";

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
const PAGES = Object.fromEntries(
  ["index.html", "jobs.html", "job.html"].map((name) => [name, read(`practice-site/${name}`)]),
);
const calls = read("checks/calls.csv").trim().split("\n").slice(1).map((line) => {
  const [phone, date, time] = line.split(",");
  return { phone, date, time };
});
const answers = readCsv(read("checks/answers.csv"));
const idsOn = (page) => [...page.matchAll(/ id="([^"]+)"/g)].map((match) => match[1]);

// The job a person does by hand, with the site's jobs and the words of its payment window.
function lookUp({ phone, date }) {
  const person = (reason) => ({ phone, result: "person", amount: "", reason });
  const jobs = findByPhone(JOBS, phone).filter((job) => job.date === date);
  if (jobs.length === 0) return person("no job found");
  if (jobs.length > 1) return person("two jobs that day");
  const [{ status, payment }] = jobs;
  if (status === "Canceled") return { phone, result: "canceled", amount: "0", reason: "" };
  if (status !== "Completed") return person("unknown status");
  const { amount, paidBy } = paymentWords(payment);
  if (!amount.startsWith("$")) return person("paid but no amount");
  const paid = Number(amount.slice(1));
  const kept = paidBy === "Card" ? Math.round(paid / 1.03) : paid;
  return { phone, result: "completed", amount: String(kept), reason: "" };
}

test("the answer sheet matches the site's jobs", () => {
  const firstCalls = calls.filter((call, place) => calls.findIndex((c) => c.phone === call.phone) === place);
  assert.deepEqual(firstCalls.map(lookUp), answers);
});

test("20 calls, 18 callers, 14 clear and 4 unclear, and $2,960 after card fees", () => {
  assert.equal(calls.length, 20);
  assert.equal(new Set(calls.map((call) => call.phone)).size, 18);
  const count = (result) => answers.filter((answer) => answer.result === result).length;
  assert.deepEqual([count("completed"), count("canceled"), count("person")], [11, 3, 4]);
  assert.equal(answers.reduce((sum, answer) => sum + Number(answer.amount), 0), 2960);
  assert.equal(new Set(answers.filter((a) => a.reason).map((a) => a.reason)).size, 4);
});

// These catch a robot that takes shortcuts. If the data changes, the traps have to stay.
test("the calls catch a robot that takes shortcuts", () => {
  const wrongAnswers = (robot) => calls.filter((call) => {
    const answer = answers.find((a) => a.phone === call.phone);
    return answer.result !== "person" && String(robot(call)) !== answer.amount;
  }).length;
  const paidFor = (job) => job.payment?.amount ?? 0;
  const jobThatDay = ({ phone, date }) => findByPhone(JOBS, phone).find((job) => job.date === date);

  const firstRow = ({ phone }) => {
    const job = findByPhone(JOBS, phone)[0];
    return job.payment?.paidBy === "Card" ? Math.round(paidFor(job) / 1.03) : paidFor(job);
  };
  const minusThreePercent = (call) => {
    const job = jobThatDay(call);
    return job.payment?.paidBy === "Card" ? Math.round(paidFor(job) * 0.97) : paidFor(job);
  };
  const feeOffUnpaid = (call) => {
    const job = jobThatDay(call);
    return job.payment?.paidBy === "Cash" ? paidFor(job) : Math.round(paidFor(job) / 1.03);
  };
  assert.ok(wrongAnswers(firstRow) > 0, "opening the first job without reading its date");
  assert.ok(wrongAnswers(minusThreePercent) > 0, "taking 3% off instead of dividing by 1.03");
  assert.ok(wrongAnswers(feeOffUnpaid) > 0, "taking a card fee off a job nobody paid yet");
});

test("every job is complete, and every phone number is a fake one", () => {
  const statuses = new Set(["Completed", "Canceled", "Gone on arrival", "Waiting", "On the way"]);
  for (const job of JOBS) {
    for (const [fact, value] of Object.entries(job)) {
      if (fact !== "payment") assert.ok(value, `job ${job.number} has no ${fact}`);
    }
    assert.match(job.phone, /^\(\d{3}\) 555-01\d\d$/);
    assert.match(job.date, /^12\/\d\d\/2026$/);
    assert.ok(statuses.has(job.status), job.status);
    if (job.status === "Completed") assert.ok(job.payment, `job ${job.number} has no payment`);
    if (job.payment && !job.payment.paidBy) assert.ok(job.payment.amount > 0);
  }
  for (const call of calls) assert.match(call.phone, /^\(\d{3}\) 555-01\d\d$/);
});

test("the jobs are listed newest first, each with its own number", () => {
  const minutes = ({ date, time }) => new Date(`${date} ${time}`).getTime();
  JOBS.slice(1).forEach((job, place) => {
    assert.ok(job.number < JOBS[place].number);
    assert.ok(minutes(job) < minutes(JOBS[place]), `job ${job.number} is out of order`);
  });
});

test("a job starts after the call that asked for it", () => {
  const minutes = ({ date, time }) => new Date(`${date} ${time}`).getTime();
  for (const answer of answers.filter((a) => a.reason !== "no job found")) {
    const call = calls.find((c) => c.phone === answer.phone);
    const jobs = findByPhone(JOBS, call.phone).filter((job) => job.date === call.date);
    for (const job of jobs) assert.ok(minutes(job) > minutes(call), `job ${job.number}`);
  }
});

test("the sign-in takes the practice name and password only", () => {
  assert.equal(rightPassword("dispatch", "yellow-truck"), true);
  assert.equal(rightPassword(" Dispatch ", "yellow-truck "), true);
  assert.equal(rightPassword("dispatch", "Yellow-truck"), false);
  assert.equal(rightPassword("", ""), false);
});

test("a phone number can be typed in any common way", () => {
  for (const typed of ["(213) 555-0112", "213-555-0112", "2135550112", "+1 213 555 0112", "1.213.555.0112"]) {
    assert.equal(readPhone(typed), "(213) 555-0112", typed);
  }
  for (const typed of ["", "555-0112", "213555011", "21355501123", "2 213 555 0112", "<b>hi</b>", "Dana"]) {
    assert.equal(readPhone(typed), null, typed);
  }
});

test("a job is found by its exact number", () => {
  assert.equal(findByNumber(JOBS, "1017").customer, "Dana");
  for (const number of [null, "", "101", "1017 ", "9999", "<script>"]) {
    assert.equal(findByNumber(JOBS, number), undefined, String(number));
  }
});

test("the payment window's words", () => {
  assert.equal(money(659.2), "$659.20");
  assert.deepEqual(paymentWords({ amount: 169.95, paidBy: "Card" }), { amount: "$169.95", paidBy: "Card", balanceDue: "$0.00" });
  assert.deepEqual(paymentWords({ amount: 275, paidBy: null }), { amount: "$275.00", paidBy: "Not paid yet", balanceDue: "$275.00" });
  assert.deepEqual(paymentWords({ amount: null, paidBy: "Card" }), { amount: "Not entered", paidBy: "Card", balanceDue: "$0.00" });
});

test("the line above the list", () => {
  assert.equal(countLine(40), "40 jobs");
  assert.equal(countLine(1, "(213) 555-0112"), "1 job for (213) 555-0112");
  assert.equal(countLine(2, "(213) 555-0155"), "2 jobs for (213) 555-0155");
  assert.equal(countLine(0, "(747) 555-0177"), "No jobs for (747) 555-0177");
});

test("a slow answer takes 2 to 6 seconds, the same every time", () => {
  const waits = new Set(JOBS.map((job) => slowSeconds(job.number)));
  assert.deepEqual([...waits].sort(), [2, 3, 4, 5, 6]);
  assert.equal(slowSeconds(1017), slowSeconds(1017));
});

test("the new look renames parts that exist, and never reuses a name", () => {
  const allIds = Object.values(PAGES).flatMap(idsOn);
  const newIds = Object.values(NEW_NAMES).map(({ id }) => id);
  assert.equal(new Set(newIds).size, newIds.length);
  for (const [oldId, { id }] of Object.entries(NEW_NAMES)) {
    assert.ok(allIds.includes(oldId), `no page has ${oldId}`);
    assert.ok(!allIds.includes(id), `${id} is already taken`);
  }
  assert.deepEqual(NEW_COLUMNS.map(([, fact]) => fact).sort(), COLUMNS.map(([, fact]) => fact).sort());
});

test("the security rules only let the pages contact the visitor counter", () => {
  const rules = read("practice-site/_headers").match(/^\/board\/\*\n {2}Content-Security-Policy: (.+)$/m)[1].split("; ");
  assert.ok(rules.includes("script-src 'self' https://static.cloudflareinsights.com"));
  assert.ok(rules.includes("default-src 'none'"));
  assert.ok(rules.includes("connect-src https://brunostuger.com/cdn-cgi/rum https://cloudflareinsights.com"));
  assert.ok(rules.includes("form-action 'none'"));
  assert.ok(rules.includes("frame-ancestors 'none'"));
  assert.doesNotMatch(rules.join(), /unsafe/);
});

// If an old button were on the page before app.js runs, a fast robot could click it, and the
// "New look" test would pass on one run and fail on the next.
test("nothing the new look renames is on the page before the script runs", () => {
  for (const [name, page] of Object.entries(PAGES)) {
    const beforeScript = page.replace(/<template id="app">[\s\S]+<\/template>/, "");
    assert.equal(page.match(/<\/?template/g).length, 2, `${name}: one template holds the whole app`);
    assert.notEqual(beforeScript, page, name);
    for (const oldId of Object.keys(NEW_NAMES)) assert.ok(!beforeScript.includes(`"${oldId}"`), `${name}: ${oldId}`);
  }
});

test("every part the script looks for is on the page that needs it", () => {
  const script = read("practice-site/app.js");
  const codeOf = (name) => script.match(new RegExp(`^function ${name}\\([^]+?^}`, "m"))[0];
  const wantedBy = (name) => [...codeOf(name).matchAll(/byId\("([^"]+)"\)/g)].map((match) => match[1]);
  const jobFacts = ["date", "time", "customer", "phone", "vehicle", "from", "to"].map((fact) => `job-${fact}`);
  const everyPage = ["app", "slow-switch", "look-switch"];
  const wanted = {
    "index.html": [...everyPage, ...wantedBy("startSignIn")],
    "jobs.html": [...everyPage, "sign-out-button", ...wantedBy("startJobs")],
    "job.html": [...everyPage, "sign-out-button", ...jobFacts, ...wantedBy("startJob")],
  };
  for (const [name, ids] of Object.entries(wanted)) {
    assert.ok(ids.length > 6, name);
    for (const id of ids) assert.equal(idsOn(PAGES[name]).filter((found) => found === id).length, 1, `${name}: ${id}`);
  }
});

test("the script is valid code, and never turns text into page code", () => {
  const path = fileURLToPath(new URL("../practice-site/app.js", import.meta.url));
  const checked = spawnSync(process.execPath, ["--check", path], { encoding: "utf8" });
  assert.equal(checked.status, 0, checked.stderr);
  assert.doesNotMatch(read("practice-site/app.js"), /innerHTML|outerHTML|insertAdjacentHTML|document\.write|eval\(/);
});

test("Cloudflare serves the site in the folder /board, and the READMEs stay offline", () => {
  assert.match(read("wrangler.jsonc"), /"directory": "\.\/practice-site",\n\s+"base_path": "\/board"/);
  assert.match(read("practice-site/.assetsignore"), /^README\.md$/m);
});

test("every page says it's a practice site, has the two switches and stays out of search results", () => {
  const strip = (page) => page.match(/<aside class="strip"[\s\S]+?<\/aside>/)[0];
  for (const [name, page] of Object.entries(PAGES)) {
    assert.match(page, /Practice site\. Made-up company, made-up data\./, name);
    assert.match(page, /<meta name="robots" content="noindex">/, name);
    assert.equal(strip(page), strip(PAGES["index.html"]), name);
    assert.match(page, /<div class="switches" hidden>/, `${name}: a switch nobody listens to yet can't be clicked`);
    assert.doesNotMatch(page, /<script(?![^>]* src=)|<style| style=| on\w+=/, `${name}: _headers blocks code written inside a page`);
  }
  const notFound = read("practice-site/404.html");
  assert.match(notFound, /Practice site\. Made-up company, made-up data\./);
  assert.match(notFound, /<meta name="robots" content="noindex">/);
});
