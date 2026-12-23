// The practice site's plain logic, with no screen: checking the sign-in, reading a phone number,
// finding jobs, writing amounts, the waits of the "Slow page" switch and the names of the "New look".
// tests/site.test.js checks all of it with Node.

// This sign-in is pretend. The sign-in page shows the name and the password to everyone, and
// they protect nothing. They're here because real office software makes a robot sign in first.
export function rightPassword(name, password) {
  return name.trim().toLowerCase() === "dispatch" && password.trim() === "yellow-truck";
}

// "213-555-0112" or "+1 213 555 0112" becomes "(213) 555-0112", the way every job writes it.
// Anything that isn't a 10-digit phone number becomes null.
export function readPhone(typed) {
  const digits = typed.replace(/\D/g, "").replace(/^1(?=\d{10}$)/, "");
  if (digits.length !== 10) return null;
  return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
}

export function findByPhone(jobs, phone) {
  return jobs.filter((job) => job.phone === phone);
}

// The number comes from the page's address (job?job=1017), so it can be anything.
export function findByNumber(jobs, number) {
  return jobs.find((job) => String(job.number) === number);
}

// 659.2 becomes "$659.20".
export function money(amount) {
  return `$${amount.toFixed(2)}`;
}

// What the payment window says. The robots read these words.
export function paymentWords(payment) {
  const owed = payment.paidBy ? 0 : payment.amount;
  return {
    amount: payment.amount === null ? "Not entered" : money(payment.amount),
    paidBy: payment.paidBy ?? "Not paid yet",
    balanceDue: money(owed),
  };
}

// The line above the list. phone is null when the list shows every job.
export function countLine(count, phone) {
  const jobs = count === 1 ? "1 job" : `${count} jobs`;
  if (!phone) return jobs;
  return count === 0 ? `No jobs for ${phone}` : `${jobs} for ${phone}`;
}

// With "Slow page" on, each answer takes 2 to 6 seconds. The wait comes from the phone or job
// number, not from luck, so every robot gets exactly the same waits on every run.
export function slowSeconds(number) {
  return 2 + (number % 5);
}

// The list's columns, in order. "New look" shows the same facts in another order.
export const COLUMNS = [
  ["Job", "number"], ["Date", "date"], ["Time", "time"], ["Customer", "customer"],
  ["Phone", "phone"], ["Vehicle", "vehicle"], ["Status", "status"],
];
export const NEW_COLUMNS = [
  ["State", "status"], ["Caller", "phone"], ["Customer", "customer"], ["Vehicle", "vehicle"],
  ["Day", "date"], ["Hour", "time"], ["No.", "number"],
];

// "New look" is like the morning after a software update: the same app, but the buttons moved and
// have new names. The left side is the id a part has today. The right side is its id and its words
// after the update. A robot that looks for the old id or the old words won't find them anymore.
export const NEW_NAMES = {
  // Sign-in page
  "name-box": { id: "user-field", words: "User" },
  "password-box": { id: "passcode-field", words: "Passcode" },
  "sign-in-button": { id: "log-in-button", words: "Log in" },
  // Jobs page
  "phone-box": { id: "caller-field", words: "Caller's number" },
  "search-button": { id: "find-button", words: "Find" },
  "all-jobs-button": { id: "clear-button", words: "Clear" },
  "count-line": { id: "list-summary" },
  "jobs-table": { id: "job-list" },
  // Job page
  "back-link": { id: "list-link", words: "All jobs" },
  "job-status": { id: "job-state", words: "State" },
  "payment-button": { id: "billing-button", words: "Billing" },
  // Payment window
  "payment-amount": { id: "billing-total", words: "Total" },
  "payment-paid-by": { id: "billing-method", words: "Method" },
  "payment-balance": { id: "billing-owed", words: "Still owed" },
  "close-button": { id: "done-button", words: "Done" },
};
