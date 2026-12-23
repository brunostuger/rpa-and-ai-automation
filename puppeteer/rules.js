// The robot's rules, with no browser: which calls to look up, what each answer means, and how to
// write the results file. They're the rules in checks/README.md.

// One line of the calls file, like: (213) 555-0112,12/15/2026,7:31 AM
const CALL = /^(\(\d{3}\) \d{3}-\d{4}),([\d/]+),(\d{1,2}:\d\d [AP]M)$/;

// A date the way the calls file and the dispatch app write it: month, day, year, like 12/15/2026.
export function isDate(text) {
  return /^(0[1-9]|1[0-2])\/(0[1-9]|[12]\d|3[01])\/\d{4}$/.test(text);
}

// Reads the calls file. A line the robot can't read stops it, so no call is ever skipped quietly.
export function readCalls(text) {
  const [heading, ...lines] = text.trim().split(/\r?\n/);
  if (heading !== "phone,date,time") throw new Error("The calls file has to start with: phone,date,time");
  if (lines.length === 0) throw new Error("The calls file has no calls.");
  const calls = lines.map((line, place) => {
    const found = line.match(CALL);
    if (!found || !isDate(found[2])) throw new Error(`Line ${place + 2} of the calls file isn't a call.`);
    const [, phone, date, time] = found;
    return { phone, date, time };
  });
  // Repeat callers count once per day, so two days in one file would hide some calls.
  if (calls.some((call) => call.date !== calls[0].date)) throw new Error("The calls file has more than one day.");
  return calls;
}

// The log and the messages only show the last four digits. In a real company these are
// customers' phone numbers.
export function shortPhone(phone) {
  return phone.slice(-4);
}

// A person who called twice counts once: only the first call from each number stays.
export function withoutRepeats(calls) {
  return calls.filter((call, place) => calls.findIndex(({ phone }) => phone === call.phone) === place);
}

// An unclear call: the robot writes down why and leaves the answer to a person.
export function leaveToPerson(reason) {
  return { result: "person", amount: "", reason };
}

export const CANCELED = { result: "canceled", amount: "0", reason: "" };

// Turns the words of the payment window into the answer for a completed job.
export function completed({ amount, method }) {
  if (amount === "Not entered") return leaveToPerson("paid but no amount");
  const paid = Number(amount.match(/^\$(\d+\.\d\d)$/)?.[1]);
  // $0.00 stops it too: a finished job that cost nothing is more likely a page that isn't ready.
  if (!(paid > 0)) throw new Error(`The rules don't say what to do with the amount "${amount}".`);
  if (method === "Card") {
    // The customer paid the price plus a 3% card fee, so the price is the amount divided by 1.03.
    return { result: "completed", amount: String(Math.round(paid / 1.03)), reason: "" };
  }
  // A job that isn't paid yet counts as cash.
  if (method === "Cash" || method === "Not paid yet") {
    return { result: "completed", amount: String(Math.round(paid)), reason: "" };
  }
  throw new Error(`The rules don't say what to do with a payment by "${method}".`);
}

// The results file, in the shape checks/README.md asks for.
export function toCsv(answers) {
  const lines = answers.map(({ phone, result, amount, reason }) => [phone, result, amount, reason].join());
  return ["phone,result,amount,reason", ...lines, ""].join("\n");
}
