# tests

Automatic tests, run with Node's own test runner: `node --test` from the main folder of the repo. GitHub runs them too, every time the code changes.

| File | What it tests |
| --- | --- |
| `check.test.js` | The checker passes a perfect file, catches each kind of mistake (a wrong amount, a guess, a missing or repeated caller), and explains files in the wrong shape |
| `site.test.js` | The practice site: its rules, its made-up jobs and its pages. It also works out the 18 answers again from what the site shows and compares them with the answer sheet, and makes sure the traps still catch a robot that takes shortcuts |
