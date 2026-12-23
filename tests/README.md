# tests

Automatic tests, run with Node's own test runner: `npm test` from the main folder of the repo. GitHub runs them too, every time the code changes.

| File | What it tests |
| --- | --- |
| `check.test.js` | The checker passes a perfect file, catches each kind of mistake (a wrong amount, a guess, a missing or repeated caller), and explains files in the wrong shape |
| `site.test.js` | The practice site: its rules, its made-up jobs, its pages and its settings. It also works out the 18 answers again from the site's jobs and compares them with the answer sheet, and makes sure the traps still catch a robot that takes shortcuts |

These tests don't open a browser. They check that `app.js`, the script behind the pages, is valid code and finds its parts. Most of what it does on the screen is tested by the robot in [`puppeteer/`](../puppeteer), which works through the pages in a real browser.
