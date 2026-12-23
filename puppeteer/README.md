# The Puppeteer robot

A software robot in plain JavaScript. It opens Chrome, signs in to the [practice dispatch site](https://brunostuger.com/board), looks up a day of ad callers one by one and writes down what each job brought in. [Puppeteer](https://pptr.dev) is Google's free tool for driving Chrome with code.

It only reads. It never changes anything in the dispatch app.

I built it with the help of Claude Code.

## Run it

You need [Node.js](https://nodejs.org) 22.12 or newer (I use version 26). From this folder:

```bash
npm install
node robot.js
```

The first command also downloads the version of Chrome that Puppeteer uses. To watch the robot work in a window, slowed down a little, use `node robot.js --show`.

It prints one line per caller, with only the last four digits of the phone number:

```text
20 calls, 18 callers to look up.
  0112  completed, $165
  0147  completed, $210
  ...
  0155  for a person: two jobs that day
  ...
Done. 14 clear, $2960 in all. 4 for a person to check.
```

The answers go to `results/results.csv`. Check them with `node ../checks/check.js results/results.csv`.

## What it does for each caller

1. Skips the repeat callers before it starts, so 20 calls become 18.
2. Searches the phone number and waits until the page names that number, so an old answer never counts as the new one.
3. Picks the job from the day of the call. No job, or two jobs, goes to a person.
4. Opens the job, checks that the phone and the date are the right ones, and reads the status.
5. If the job was completed, opens the payment. If it was paid by card, takes off the 3% card fee.

It never sleeps for a fixed time. Each step waits until its part of the page is there and ready, up to 15 seconds, so it's quick on a quick day and patient on a slow one.

One limit: it believes the first words a part shows. The practice site fills in each job and payment all at once, so that's safe here. On an app that first shows "Not paid yet" and changes it to "Card" a moment later, I'd add a check for that page.

## When something goes wrong

It stops, says what it was waiting for, takes a picture of the page and saves no results:

```text
Stopped, and saved no results. Waited 15 seconds for the name box (#name-box) on
https://brunostuger.com/board/. Is the page down, very slow, or did it change?
There's a picture of the page in .../puppeteer/results/results-failure.png
```

Two choices behind that:

- **All or nothing.** Half a list looks just like a whole one, so the file is only written when every caller has an answer. Yesterday's file is deleted when the robot starts, so nobody can mistake it for today's.
- **No guessing.** A payment type the rules don't mention, a date it can't read, or a page that contradicts itself stops the robot. A job status it doesn't know goes to a person, because the rules say so. A wrong number that looks right is worse than no number.

## Measured

On 2026-12-23, on my Mac with home internet, against the live practice site. Five runs of each kind, and the middle one counts. The time starts with the command and ends when the robot is done, so opening Chrome is included. Every run is in [`measured-runs.csv`](measured-runs.csv).

| Kind of day | Right answers | Time (middle of 5) |
| --- | --- | --- |
| Normal | 18 of 18, all 5 runs | 10.2 seconds |
| Slow page: every answer takes 2 to 6 seconds | 18 of 18, all 5 runs | 202 seconds (3 minutes 22) |
| New look: a software update renamed the buttons | None. It stopped and saved nothing, all 5 runs | 17 seconds until it stopped |
| New look, after the repair | 18 of 18, all 5 runs | 10.4 seconds |

**The repair took 54 seconds.** I gave a fresh Claude Code helper the broken robot, its error message and the updated page. It knew that `names.js` was the place to look, and it wasn't allowed to open the practice site's code. It changed 13 names in `names.js`, and the next run got all 18 right. Those names are the `after-update` list, and `node robot.js --names after-update` uses them. That's an AI's time. I haven't timed a person.

**Building it:** Claude Code wrote the first version in about 2 minutes, and it got 18 of 18 on its first run. The practice site, the rules and the checker were already there. With the tests, the measurements and three rounds of review it took about an hour.

## What's in this folder

| File or folder | What it is |
| --- | --- |
| `robot.js` | The command: reads the calls, starts the work, saves the answers |
| `look-up.js` | The part that works like a person: sign in, search, open, read |
| `rules.js` | The rules with no browser: repeat callers, the card fee, what goes to a person |
| `names.js` | Where to find each button and field. After a software update, this is the file to repair |
| `chrome.js` | Opens Chrome the same way every time |
| `bad-day.js` | Flips the practice site's switches in a new Chrome profile, for the tests and the measuring |
| `measure.js` | Runs the robot 20 times on the live practice site, times it and grades every run |
| `measured-runs.csv` | What `measure.js` wrote down: one line per run |
| [`tests/`](tests) | The tests |
| `package.json` | The robot's name, its one package (Puppeteer) and the test command. `allowScripts` lets Puppeteer download its Chrome when you run `npm install` |
| `package-lock.json` | The exact version of every package, so every computer gets the same ones |

Two more folders show up when you use it, and git doesn't save them: `node_modules/` (the packages) and `results/`.

## What I'd add for a real company

- A sign-in for the robot that can only read, with its password in a password vault. The one in the code is the practice sign-in that the site shows to everyone.
- A message to a person when the robot stops, and a daily list of the callers it left for them.
- If the dispatch software has an API (a side door made for programs), use that first and keep the clicking robot as the backup.
