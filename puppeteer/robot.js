// The robot's command: reads the day's calls, looks each caller up on the practice dispatch site
// and saves the answers. How to run it: node robot.js   (add --show to watch it work)
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { lookUpCalls } from "./look-up.js";
import { NAMES } from "./names.js";
import { readCalls, shortPhone, toCsv, withoutRepeats } from "./rules.js";

const nextToMe = (path) => fileURLToPath(new URL(path, import.meta.url));

const OPTIONS = {
  site: { type: "string", default: "https://brunostuger.com/board/" }, // the dispatch app's address
  calls: { type: "string", default: nextToMe("../checks/calls.csv") }, // the day's calls
  out: { type: "string", default: nextToMe("results/results.csv") }, // where the answers go
  names: { type: "string", default: "today" }, // which names to look for, from names.js
  wait: { type: "string", default: "15" }, // seconds to wait for one part of a page before giving up
  profile: { type: "string" }, // a Chrome profile folder to use, instead of a new empty one
  show: { type: "boolean", default: false }, // open a window and go slower, for people to watch
};

const inWords = ({ result, amount, reason }) => (result === "person" ? `for a person: ${reason}` : `${result}, $${amount}`);

async function run(options) {
  if (resolve(options.out) === resolve(options.calls)) throw new Error("--out is the calls file, and it would be overwritten.");

  // Yesterday's answers go away first. If this run fails, nobody can mistake them for today's.
  const picture = options.out.replace(/(\.csv)?$/, "-failure.png");
  mkdirSync(dirname(options.out), { recursive: true });
  rmSync(options.out, { force: true });
  rmSync(picture, { force: true });

  const seconds = Number(options.wait);
  if (!(seconds >= 1 && seconds <= 120)) throw new Error("--wait takes a number of seconds, from 1 to 120");
  if (!Object.hasOwn(NAMES, options.names)) throw new Error(`--names takes one of: ${Object.keys(NAMES).join(", ")}`);

  const calls = readCalls(readFileSync(options.calls, "utf8"));
  const callers = withoutRepeats(calls);
  console.log(`${calls.length} calls, ${callers.length} callers to look up.`);

  const answers = await lookUpCalls({
    calls: callers,
    site: options.site,
    names: NAMES[options.names],
    seconds,
    show: options.show,
    profile: options.profile,
    picture,
    onAnswer: (answer) => console.log(`  ${shortPhone(answer.phone)}  ${inWords(answer)}`),
  });

  // Saved only when every caller has an answer: half a list looks just like a whole one.
  writeFileSync(options.out, toCsv(answers));
  const total = answers.reduce((sum, answer) => sum + Number(answer.amount), 0);
  const unclear = answers.filter((answer) => answer.result === "person").length;
  console.log(`Done. ${answers.length - unclear} clear, $${total} in all. ${unclear} for a person to check.`);
  console.log(`Saved in ${options.out}`);
}

let options;
try {
  options = parseArgs({ options: OPTIONS }).values;
} catch (error) {
  console.error(`The robot didn't start. ${error.message}`);
  process.exit(1);
}

try {
  await run(options);
} catch (error) {
  console.error(`Stopped, and saved no results. ${error.message}`);
  process.exitCode = 1;
}
