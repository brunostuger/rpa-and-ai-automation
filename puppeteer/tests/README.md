# Tests of the robot

Run them with `npm test` from the `puppeteer/` folder. GitHub runs them too, every time the code changes. They take about half a minute on my Mac and never touch the live site.

| File | What it is |
| --- | --- |
| `rules.test.js` | The rules without a browser: reading the calls, the card fee, and what happens with words the rules don't know |
| `robot.test.js` | The whole robot in a real Chrome without a window: all 18 callers on a normal day, a slow page, and the morning after a software update |
| `practice-server.js` | The small web server that hands out a copy of the practice site for these tests |

## The most important tests

A robot that stops is annoying. A robot that writes down a wrong answer is dangerous, because nobody notices. So most tests here break something and check that the robot stops:

- **Each of the 16 parts it uses gets a new name, one at a time.** The robot has to stop and say which part it couldn't find. For example, "I can't see the list" must never turn into "no job found".
- **It stops halfway.** The first callers already have answers, and still nothing may be saved.
- **The page contradicts itself.** It says 1 job and lists none, lists another caller's job, or opens the wrong one.
- **The words change.** A new way of writing dates or amounts, or a payment type the rules don't know.
- **The sign-in is refused.** The robot has to say so, because an old password is a common reason for a robot to stop.
- **Yesterday's results are still in the folder.** After a failed run they have to be gone.
