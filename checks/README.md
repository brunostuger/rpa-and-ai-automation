# checks

Everything a robot needs to be tested fairly: the same calls, the same rules and the same checker for every robot.

| File | What it is |
| --- | --- |
| `calls.csv` | The day's 20 ad calls: phone, date and time. This is what a robot starts with |
| `answers.csv` | The answer sheet: the right result for each of the 18 callers. A robot never reads it |
| `check.js` | The command that checks a robot's file |
| `grade.js` | The grading itself: it reads the file, compares it with the answer sheet and explains each mistake |

All the people, phone numbers and prices are made up.

## The rules every robot follows

1. A person who called twice counts once.
2. Look up the phone number and use the job from the day of the call.
3. **Completed:** write down the amount. If it was paid by card, take off the 3% card fee: divide by 1.03 and round to whole dollars. A job that isn't paid yet counts as cash, so nothing comes off.
4. **Canceled:** the amount is 0.
5. **Not clear? Don't guess.** Write down the reason and leave it to a person.

## The file a robot writes

One row per caller, in any order:

| Column | What goes in it |
| --- | --- |
| `phone` | The phone number, written like in `calls.csv` |
| `result` | `completed`, `canceled` or `person` |
| `amount` | Whole dollars, no dollar sign. `0` when canceled. Empty for `person`, because we don't know it |
| `reason` | Only for `person`: `no job found`, `two jobs that day`, `unknown status` or `paid but no amount` |

`answers.csv` has the same shape, so it's also an example of a perfect file.

## The traps

- Four unclear callers, one for each reason above. One of them shows a $75 payment next to a status the rules don't mention ("Gone on arrival": the driver got there and the car was gone), so a robot that skips the status would write down $75.
- Two callers also have a job on another day. Opening the first job on the list gives a wrong answer for one of them.
- One card payment is big enough that taking off 3% and dividing by 1.03 give different answers.
- Two completed jobs aren't paid yet.

## Run the checker

From the main folder of the repo:

```bash
node checks/check.js path/to/results.csv
```

It prints how many of the 18 are right and explains each mistake.
