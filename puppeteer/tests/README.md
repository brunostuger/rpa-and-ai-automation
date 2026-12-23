# Tests of the robot

Run them with `npm test` from the `puppeteer/` folder. GitHub runs them too, every time the code changes. They take about 20 seconds and never touch the live site.

| File | What it is |
| --- | --- |
| `rules.test.js` | The rules without a browser: reading the calls, the card fee, and what happens with words the rules don't know |
| `robot.test.js` | The whole robot in a real Chrome without a window: all 18 callers on a normal day, a slow page, and the morning after a software update |
| `practice-server.js` | The small web server that hands out a copy of the practice site for these tests |

## The most important tests

A robot that stops is annoying. A robot that writes down a wrong answer is dangerous, because nobody notices. So most tests here break something and check that the robot stops:

- **Each of the 15 parts it uses gets a new name, one at a time.** The robot has to stop and say which part it couldn't find. For example, "I can't see the list" must never turn into "no job found".
- **The page contradicts itself.** It says 1 job and lists none, or another job opens.
- **The payment has words the rules don't know**, like a new payment type.
- **Yesterday's results are still in the folder.** After a failed run they have to be gone.
