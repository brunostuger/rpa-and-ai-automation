// The part that works like a person: it opens Chrome, signs in and looks up one caller after
// another. It only reads. It never changes anything in the dispatch app.
import { setTimeout } from "node:timers/promises";
import { TimeoutError } from "puppeteer";
import { openChrome } from "./chrome.js";
import { CANCELED, completed, isDate, leaveToPerson, shortPhone } from "./rules.js";

// The practice sign-in, which the site shows to everyone. A real robot's password goes in a
// password vault, never in the code.
const SIGN_IN = { name: "dispatch", password: "yellow-truck" };

// Looks up every call and gives back one answer for each. If anything goes wrong it takes a
// picture of the page, closes Chrome and passes the error on.
export async function lookUpCalls({ calls, site, names, seconds, show, profile, picture, onAnswer }) {
  const browser = await openChrome({ profile, show });
  let page;
  try {
    page = await browser.newPage();
    page.setDefaultTimeout(seconds * 1000);
    const screen = new Screen(page, names, seconds);
    await signIn(page, screen, site);
    const answers = [];
    for (const call of calls) {
      const answer = await lookUp(screen, call).catch((error) => {
        throw new Error(`Caller ${shortPhone(call.phone)}: ${error.message}`, { cause: error });
      });
      answers.push({ phone: call.phone, ...answer });
      onAnswer(answers.at(-1));
    }
    return answers;
  } catch (error) {
    // The picture is a bonus: if it can't be taken in 5 seconds, the error goes on without it.
    const taken = await Promise.race([
      page?.screenshot({ path: picture }).catch(() => null),
      setTimeout(5000, null, { ref: false }),
    ]);
    if (taken) error.message += `\nThere's a picture of the page in ${picture}`;
    throw error;
  } finally {
    await browser.close();
  }
}

async function signIn(page, screen, site) {
  await page.goto(site);
  await screen.fill("name box", SIGN_IN.name);
  await screen.fill("password box", SIGN_IN.password);
  await screen.click("sign-in button");
  await screen.find("search box").catch((error) => {
    throw new Error(`The sign-in didn't open the jobs page. ${error.message}`, { cause: error });
  });
}

// One caller, step by step like a person, with the rules from checks/README.md.
async function lookUp(screen, call) {
  await screen.fill("search box", call.phone);
  await screen.click("search button");
  // The line has to name this caller, so an old answer never counts as the new one.
  const line = await screen.read("line above the list", ` for ${call.phone}`);
  const jobs = await screen.readList();
  // It can say "No jobs for", "1 job for" or "2 jobs for". Something like "1 of 2 jobs for" stops the robot.
  const count = line.startsWith("No jobs for") ? 0 : Number(line.match(/^(\d+) jobs? for/)?.[1]);
  if (Number.isNaN(count)) throw new Error("Couldn't read the line above the list. Did the page change?");
  if (jobs.length !== count) throw new Error(`The page says ${count} jobs, but the list has ${jobs.length}.`);
  // "No job found" is only true when the list can be trusted: every row has to name this caller
  // and have a date the robot can read.
  if (!jobs.every((job) => job.words.includes(call.phone))) throw new Error("The list shows another caller's jobs.");
  if (!jobs.every((job) => isDate(job.date))) {
    throw new Error(`Couldn't read the date "${jobs.find((job) => !isDate(job.date)).date}" on the list. Did the page change?`);
  }

  const thatDay = jobs.filter((job) => job.date === call.date);
  if (thatDay.length === 0) return leaveToPerson("no job found");
  if (thatDay.length > 1) return leaveToPerson("two jobs that day");

  await screen.openFromList(thatDay[0].row);
  const status = await screen.read("job status");
  const phone = await screen.read("job phone");
  const date = await screen.read("job date");
  if (phone !== call.phone || date !== call.date) throw new Error("The wrong job opened.");

  const answer = await answerFor(screen, status);
  await screen.click("back link");
  return answer;
}

async function answerFor(screen, status) {
  if (status === "Canceled") return CANCELED;
  if (status !== "Completed") return leaveToPerson("unknown status");
  await screen.click("payment button");
  const amount = await screen.read("payment amount");
  const method = await screen.read("payment method");
  await screen.click("close button");
  return completed({ amount, method });
}

// The robot's eyes and hands. Each step waits until its part is there and ready, so the robot
// works at the page's speed. If that takes too long, the error says which part was missing.
class Screen {
  constructor(page, names, seconds) {
    this.page = page;
    this.names = names;
    this.seconds = seconds;
  }

  // inside is for something within the part, like one row of the list.
  async use(part, step, inside = "") {
    const name = this.names[part] + inside;
    try {
      return await step(this.page.locator(name).setVisibility("visible"));
    } catch (error) {
      if (!(error instanceof TimeoutError)) throw error;
      throw new Error(
        `Waited ${this.seconds} seconds for the ${part} (${name}) on ${this.page.url()}. ` +
        "Is the page down, very slow, or did it change?", { cause: error });
    }
  }

  find(part) {
    return this.use(part, (found) => found.waitHandle());
  }

  fill(part, words) {
    return this.use(part, (found) => found.fill(words));
  }

  click(part) {
    return this.use(part, (found) => found.click());
  }

  // Reads a part's words once they're there. With an ending, it waits for words that end like that.
  read(part, ending = "") {
    return this.use(part, (found) => found
      .filter((element, end) => element.textContent !== "" && element.textContent.endsWith(end), ending)
      .map((element) => element.textContent)
      .wait());
  }

  // Reads each row of the list: which row it is, all its words, and its date. An empty list is
  // hidden on this page, so this is the one part that doesn't have to be visible.
  readList() {
    return this.use("list of jobs", (found) => found
      .setVisibility(null)
      .map((table, dateColumn) => [...table.tBodies[0].rows].map((row, place) => ({
        row: place + 1,
        words: row.textContent,
        date: row.querySelector(dateColumn)?.textContent ?? "",
      })), this.names["date column"])
      .wait());
  }

  openFromList(row) {
    return this.use("list of jobs", (link) => link.click(), ` tbody tr:nth-child(${row}) a`);
  }
}
