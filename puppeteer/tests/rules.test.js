// Tests for the robot's rules, without a browser: reading the calls, the money and the results file.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { completed, readCalls, toCsv, withoutRepeats } from "../rules.js";

const DAY = readFileSync(new URL("../../checks/calls.csv", import.meta.url), "utf8");
const answer = (amount) => ({ result: "completed", amount, reason: "" });

test("the day has 20 calls from 18 callers, and the first call of each stays", () => {
  const calls = readCalls(DAY);
  const callers = withoutRepeats(calls);
  assert.deepEqual([calls.length, callers.length], [20, 18]);
  assert.deepEqual(callers[0], { phone: "(213) 555-0112", date: "12/15/2026", time: "7:31 AM" });
  assert.equal(callers.find((call) => call.phone === "(424) 555-0186").time, "3:30 PM");
});

test("a calls file from Windows reads the same", () => {
  assert.deepEqual(readCalls(DAY.replaceAll("\n", "\r\n")), readCalls(DAY));
});

test("a calls file the robot can't read stops it, and says which line", () => {
  const withLine = (line) => () => readCalls(`phone,date,time\n(213) 555-0112,12/15/2026,7:31 AM\n${line}\n`);
  for (const line of ["213-555-0112,12/15/2026,7:31 AM", "(213) 555-0112,2026-12-15,7:31 AM", "(213) 555-0112,15/12/2026,7:31 AM", "(213) 555-0112,12/15/2026", "Dana"]) {
    assert.throws(withLine(line), /Line 3 of the calls file isn't a call/, line);
  }
  assert.throws(() => readCalls("number,day\n1,2"), /has to start with: phone,date,time/);
  assert.throws(() => readCalls(""), /has to start with/);
  assert.throws(() => readCalls("phone,date,time\n"), /has no calls/);
  assert.throws(withLine("(213) 555-0112,12/16/2026,7:31 AM"), /more than one day/);
});

test("the 3% card fee comes off card payments only", () => {
  assert.deepEqual(completed({ amount: "$169.95", method: "Card" }), answer("165"));
  assert.deepEqual(completed({ amount: "$659.20", method: "Card" }), answer("640")); // taking off 3% would say 639
  assert.deepEqual(completed({ amount: "$210.00", method: "Cash" }), answer("210"));
  assert.deepEqual(completed({ amount: "$275.00", method: "Not paid yet" }), answer("275"));
});

test("paid but no amount goes to a person", () => {
  assert.deepEqual(completed({ amount: "Not entered", method: "Card" }), { result: "person", amount: "", reason: "paid but no amount" });
});

test("words the rules don't know stop the robot instead of making it guess", () => {
  assert.throws(() => completed({ amount: "$100.00", method: "Visa" }), /payment by "Visa"/);
  for (const amount of ["", "100", "$100", "$0.00", "$1,200.00", "-$20.00", "See notes"]) {
    assert.throws(() => completed({ amount, method: "Cash" }), /The rules don't say what to do with the amount/, amount);
  }
});

test("the results file has the shape checks/README.md asks for", () => {
  assert.equal(
    toCsv([{ phone: "(213) 555-0112", ...answer("165") }, { phone: "(747) 555-0177", result: "person", amount: "", reason: "no job found" }]),
    "phone,result,amount,reason\n(213) 555-0112,completed,165,\n(747) 555-0177,person,,no job found\n",
  );
});
