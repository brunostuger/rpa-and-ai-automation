# RPA and AI automation

[![Checks](https://github.com/brunostuger/rpa-and-ai-automation/actions/workflows/checks.yml/badge.svg)](https://github.com/brunostuger/rpa-and-ai-automation/actions/workflows/checks.yml)

**Try the practice site: [brunostuger.com/board](https://brunostuger.com/board)** (name `dispatch`, password `yellow-truck`)

A towing company pays for ads and wants to know what each ad call brought in. So every day somebody opens the dispatch software and does the same thing for each caller: search the phone number, read if the job was completed or canceled, open the payment, take off the card fee and type the amount into a list.

That's a good job for a software robot (RPA): a program that clicks through screens like a person. I built one with Puppeteer for real towing companies. This repo does the same kind of job in the open, with a made-up company, so anyone can look at it and try it.

**Here today:** the place where the robots practice, the checker that grades them, the first robot, written in code with Puppeteer, and the first version of the same robot in UiPath. The UiPath one looks up one caller so far. Next it gets the whole list, so I can compare the two on the same calls.

I built this with the help of Claude Code, Anthropic's coding tool. I decided what it does and which cases it has to handle, Claude Code helped write the code, and I can explain every part of it.

## The practice site

A small dispatch app for BSV Towing, a company that doesn't exist. It has a sign-in, a list of 40 jobs, a search by phone number, a page for each job and a payment window. Two switches at the top make a robot's life harder on purpose:

- **Slow page:** every answer takes 2 to 6 seconds. The waits are the same on every run, so two robots get the same test.
- **New look:** buttons move and get new names, like the morning after a software update. The facts stay the same.

## The test

[`checks/calls.csv`](checks/calls.csv) has a day of 20 ad calls. Two people called twice, so there are 18 callers to look up. 14 have a clear answer: 11 completed jobs and 3 canceled ones, $2,960 after card fees. The other 4 are unclear on purpose, and a robot should leave those to a person instead of guessing. [`checks/README.md`](checks/README.md) has the rules and the traps.

The checker compares a robot's file with the answer sheet:

```text
$ node checks/check.js results.csv
17 of 18 right.
  (818) 555-0144: should be person (unknown status). The file says completed, amount 75.
```

## The Puppeteer robot

It signs in, searches each caller, opens the job from that day, reads the status and the payment, and leaves the unclear ones to a person. When it can't find or can't trust something on the page, it stops, says why and saves nothing, because a wrong number that looks right is worse than no number.

| Kind of day | Right answers | Time |
| --- | --- | --- |
| Normal | 18 of 18 | 10.2 seconds |
| Slow page | 18 of 18 | 3 minutes 22 seconds |
| New look, the morning after a software update | It stopped and saved nothing | 17 seconds until it stopped |
| New look, after a 54-second repair by Claude Code | 18 of 18 | 10.4 seconds |

Each time is the middle one of 5 runs.

How it works and how I measured it: [`puppeteer/`](puppeteer).

## What's in this repo

| File or folder | What it is |
| --- | --- |
| [`practice-site/`](practice-site) | The practice dispatch app: plain HTML, CSS and JavaScript |
| [`checks/`](checks) | The list of calls, the answer sheet and the checker |
| [`puppeteer/`](puppeteer) | The robot written in code, with its own tests and measurements |
| [`uipath/`](uipath) | The same robot built in UiPath Studio. First version: it looks up one caller |
| [`tests/`](tests) | Tests for the site and the checker |
| [`.github/workflows/`](.github/workflows) | Runs the tests on GitHub every time the code changes |
| `wrangler.jsonc` | Settings for Cloudflare, which hosts the practice site |
| `package.json` | Tells Node.js how to read the code and how to run the tests of the site and the checker. They need no packages; the Puppeteer robot has its own list in `puppeteer/` |
| `.gitattributes` | Keeps the files the same on Windows, Mac and Linux |
| `.gitignore` | Files git never saves, like secret files, Mac folder settings and the pictures UiPath takes of the screen |

## Run it on your computer

You need [Node.js](https://nodejs.org) (I use version 26).

```bash
npm test
```

That tests the site and the checker. The Puppeteer robot has its own commands, in [`puppeteer/README.md`](puppeteer/README.md). How to run the UiPath one is in [`uipath/README.md`](uipath/README.md).

To open the practice site from your own computer, start a small web server. The first time, npx asks to download it:

```bash
npx http-server practice-site -a 127.0.0.1 -p 8080 -c-1
```

Then open http://localhost:8080.

## Credits

Fonts: IBM Plex by IBM, under the SIL Open Font License 1.1.
