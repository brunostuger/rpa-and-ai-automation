// Runs the three pages: sign in (index.html), the list of jobs (jobs.html) and one job (job.html).
// There's no server behind it. The jobs come from jobs-data.js and the rules from logic.js.
import { JOBS } from "./jobs-data.js";
import {
  COLUMNS, NEW_COLUMNS, NEW_NAMES, countLine, findByNumber, findByPhone, paymentWords, readPhone,
  rightPassword, slowSeconds,
} from "./logic.js";

const byId = (id) => document.getElementById(id);

// The browser remembers three things, and none of them is a cookie. The switches stay until
// someone flips them back (localStorage). The sign-in ends when the tab closes (sessionStorage).
const SLOW = "board-slow-page";
const NEW_LOOK = "board-new-look";
const SIGNED_IN = "board-signed-in";

// A browser can be set to block all of this. Then nothing is remembered, and the sign-in says why.
function recall(where, name) {
  try { return window[where].getItem(name); } catch { return null; }
}
function remember(where, name, value) {
  try { window[where].setItem(name, value); return true; } catch { return false; }
}

const slowPage = recall("localStorage", SLOW) === "on";
const newLook = recall("localStorage", NEW_LOOK) === "on";

// Shows an answer right away, or after a few seconds when "Slow page" is on. A new question
// cancels the one before it, so a late answer can never cover a newer one.
let waiting;
function answer(number, show) {
  clearTimeout(waiting);
  if (slowPage) waiting = setTimeout(show, slowSeconds(number) * 1000);
  else show();
}

function startSwitches() {
  for (const [id, name, on] of [["slow-switch", SLOW, slowPage], ["look-switch", NEW_LOOK, newLook]]) {
    byId(id).checked = on;
    byId(id).addEventListener("change", (event) => {
      remember("localStorage", name, event.target.checked ? "on" : "off");
      location.reload();
    });
  }
  document.querySelector(".switches").hidden = false; // now they can be clicked
}

function startSignIn() {
  const name = byId("name-box");
  const password = byId("password-box");
  const message = byId("sign-in-message");
  const button = byId("sign-in-button");

  byId("sign-in-form").addEventListener("submit", (event) => {
    event.preventDefault();
    message.textContent = "";
    button.disabled = true;
    answer(1, () => {
      button.disabled = false;
      if (!rightPassword(name.value, password.value)) {
        message.textContent = "That's not the practice name and password. Copy them from this page.";
        password.focus();
      } else if (!remember("sessionStorage", SIGNED_IN, "yes")) {
        message.textContent = "Your browser doesn't let this site remember that you signed in. Allow site data for it and try again.";
      } else {
        // replace, so the Back button doesn't come back to the sign-in page.
        location.replace("jobs");
      }
    });
  });
}

function startJobs() {
  const box = byId("phone-box");
  const line = byId("count-line");
  const table = byId("jobs-table");
  const columns = newLook ? NEW_COLUMNS : COLUMNS;

  function clear(words) {
    table.hidden = true;
    table.tBodies[0].replaceChildren();
    line.textContent = words;
  }

  function show(jobs, phone) {
    table.tBodies[0].replaceChildren(...jobs.map((job) => jobRow(job, columns)));
    table.hidden = jobs.length === 0;
    line.textContent = countLine(jobs.length, phone);
  }

  function showAll() {
    box.value = "";
    clear("Loading jobs...");
    answer(1, () => show(JOBS));
  }

  byId("search-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const phone = readPhone(box.value);
    clear("Searching...");
    if (!phone) {
      answer(0, () => clear("Type the whole phone number, 10 digits."));
      return;
    }
    answer(Number(phone.slice(-4)), () => show(findByPhone(JOBS, phone), phone));
  });
  byId("all-jobs-button").addEventListener("click", showAll);

  const headings = columns.map(([words, fact]) => cell("th", words, fact));
  table.tHead.rows[0].append(...headings, cell("td", "", "open"));
  showAll();
}

function jobRow(job, columns) {
  const row = document.createElement("tr");
  row.append(...columns.map(([, fact]) => cell("td", job[fact], fact)));
  const link = document.createElement("a");
  link.href = `job?job=${job.number}`;
  link.textContent = newLook ? "View" : "Open";
  link.setAttribute("aria-label", `${link.textContent} job ${job.number}`);
  const last = cell("td", "", "open");
  last.append(link);
  row.append(last);
  return row;
}

function cell(tag, words, fact) {
  const made = document.createElement(tag);
  made.className = `col-${fact}`;
  made.textContent = words;
  return made;
}

function startJob() {
  const message = byId("job-message");
  const job = findByNumber(JOBS, new URLSearchParams(location.search).get("job"));
  if (!job) {
    message.textContent = "There's no job with that number.";
    return;
  }

  const ticket = byId("ticket");
  const status = byId("job-status");
  const button = byId("payment-button");
  const payment = byId("payment-window");
  const paymentMessage = byId("payment-message");
  const paymentFacts = byId("payment-facts");
  const amount = byId("payment-amount");
  const paidBy = byId("payment-paid-by");
  const balance = byId("payment-balance");

  message.textContent = "Loading job...";
  answer(job.number, () => {
    message.textContent = "";
    document.title = `Job ${job.number}, BSV Towing Dispatch`;
    byId("job-title").textContent = `Job ${job.number}`;
    status.textContent = job.status;
    status.dataset.status = job.status;
    for (const fact of ["date", "time", "customer", "phone", "vehicle", "from", "to"]) {
      byId(`job-${fact}`).textContent = job[fact];
    }
    button.hidden = !job.payment;
    byId("no-payment").hidden = Boolean(job.payment);
    ticket.hidden = false;
  });

  button.addEventListener("click", () => {
    paymentFacts.hidden = true;
    paymentMessage.textContent = "Loading payment...";
    payment.showModal();
    answer(job.number + 2, () => {
      const words = paymentWords(job.payment);
      amount.textContent = words.amount;
      paidBy.textContent = words.paidBy;
      balance.textContent = words.balanceDue;
      paymentMessage.textContent = "";
      paymentFacts.hidden = false;
    });
  });
  byId("close-button").addEventListener("click", () => payment.close());
  if (newLook) ticket.querySelector(".ticket-head").append(button);
}

// Gives every part its name from after the "software update" (see NEW_NAMES in logic.js).
function applyNewLook() {
  document.documentElement.dataset.look = "new";
  for (const [oldId, { id, words }] of Object.entries(NEW_NAMES)) {
    const part = byId(oldId);
    if (!part) continue; // it's on another page
    const label = document.querySelector(`label[for="${oldId}"]`);
    part.id = id;
    if (label) label.htmlFor = id;
    // The new words go on the field's label, on the heading next to a fact, or on the button itself.
    const wordsGoOn = label ?? (part.matches("dd") ? part.previousElementSibling : part);
    if (words) wordsGoOn.textContent = words;
  }
}

// Takes the app out of its template and starts it. The browser does all of this in one go, so
// nobody, not even a fast robot, sees the page before its parts have the right names.
function openPage(page) {
  byId("app").replaceWith(byId("app").content);
  if (page === "sign-in") {
    startSignIn();
  } else {
    byId("sign-out-button").addEventListener("click", () => {
      sessionStorage.removeItem(SIGNED_IN);
      location.assign("./");
    });
    if (page === "jobs") startJobs();
    if (page === "job") startJob();
  }
  // Last, because the code above finds each part by the id it has today.
  if (newLook) applyNewLook();
}

startSwitches();
const page = document.body.dataset.page;
const signedIn = Boolean(recall("sessionStorage", SIGNED_IN));
if (page === "sign-in" && signedIn) location.replace("jobs");
else if (page !== "sign-in" && !signedIn) location.replace("./");
else openPage(page);

// The Back button can bring back a page exactly as it was left, with old answers and with the
// switches in their old position. So every page is emptied when someone leaves it, and loaded
// again when they come back. Without the first part, the old buttons show up for a moment.
window.addEventListener("pagehide", () => document.body.replaceChildren());
window.addEventListener("pageshow", (event) => {
  if (event.persisted) location.reload();
});
