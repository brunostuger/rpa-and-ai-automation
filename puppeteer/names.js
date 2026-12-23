// Where to find each part of the dispatch app: our plain name for it on the left, the name the
// page's code gives it on the right ("#" means id, "." means class). A software update usually
// changes these, so they're together in this file. The words the robot reads, like "Completed",
// and how it goes through the rows of the list are in look-up.js and rules.js.
//
// today works on the practice site as it is. after-update is the repair for its "New look" switch.
export const NAMES = {
  today: {
    // Sign-in page
    "name box": "#name-box",
    "password box": "#password-box",
    "sign-in button": "#sign-in-button",
    // Jobs page
    "search box": "#phone-box",
    "search button": "#search-button",
    "line above the list": "#count-line",
    "list of jobs": "#jobs-table",
    "date column": ".col-date",
    // Job page
    "job status": "#job-status",
    "job phone": "#job-phone",
    "job date": "#job-date",
    "payment button": "#payment-button",
    "back link": "#back-link",
    // Payment window
    "payment amount": "#payment-amount",
    "payment method": "#payment-paid-by",
    "close button": "#close-button",
  },
  "after-update": {
    // Sign-in page
    "name box": "#user-field",
    "password box": "#passcode-field",
    "sign-in button": "#log-in-button",
    // Jobs page
    "search box": "#caller-field",
    "search button": "#find-button",
    "line above the list": "#list-summary",
    "list of jobs": "#job-list",
    "date column": ".col-date",
    // Job page
    "job status": "#job-state",
    "job phone": "#job-phone",
    "job date": "#job-date",
    "payment button": "#billing-button",
    "back link": "#list-link",
    // Payment window
    "payment amount": "#billing-total",
    "payment method": "#billing-method",
    "close button": "#done-button",
  },
};
