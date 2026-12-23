# practice-site

The practice dispatch app at [brunostuger.com/board](https://brunostuger.com/board). Plain HTML, CSS and JavaScript with no build step: Cloudflare hands out these files as they are. There's no server code, no database and no cookies.

| File or folder | What it is |
| --- | --- |
| `index.html` | The sign-in page. The sign-in is pretend: the page shows the name and the password, and they protect nothing. It's here because real office software makes a robot sign in first |
| `jobs.html` | The list of jobs, with the search by phone number |
| `job.html` | One job, and its payment window |
| `404.html` | What visitors see at an address that isn't here |
| `app.js` | Runs the pages: the sign-in, the search, the payment window and the two switches |
| `logic.js` | The rules without the screen: reading a phone number, finding jobs, the payment's words, the waits of "Slow page" and the names of "New look" |
| `jobs-data.js` | The 40 made-up jobs |
| `style.css` | Colors and layout |
| `fonts/` | IBM Plex Sans |
| `favicon.ico` | The little icon in the browser tab, the same as brunostuger.com's |
| `_headers` | Security rules Cloudflare sends to the browser with every file |
| `.assetsignore` | Files that stay off the live site, like this one |

## What "Slow page" changes

The sign-in, the list, the search, the job and the payment each take 2 to 6 seconds. Until then the page says "Loading..." or "Searching...", and the sign-in button turns gray. The sign-in and the full list always take 3 seconds. The other waits come from the phone or job number, so they're the same on every run.

## What "New look" changes

The list is in `NEW_NAMES` in `logic.js`. In short:

- Buttons, fields and most labels get new words: "Search" is "Find", "Open payment" is "Billing", "Amount" is "Total".
- Those parts also get new ids, the names code uses to find them. The class names stay.
- The search moves to the other side, the payment button moves next to the job number, and the list's columns change order.

The jobs, amounts and statuses don't change, so the right answers are the same.

## What the browser remembers

The two switches (until you flip them back) and that you signed in (until you close the tab). A job opened in a new tab asks for the sign-in again and then shows the list. What you type is never saved or sent.

## On small screens

The list shows fewer columns in a narrow window: under 960 pixels the vehicle goes, under 704 the time and the customer, and under 432 the job number. A robot should use a window of at least 960 pixels to see them all.
