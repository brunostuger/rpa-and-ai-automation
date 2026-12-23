# The UiPath robot

The same job as the [Puppeteer robot](../puppeteer), built in [UiPath Studio](https://www.uipath.com/product/studio). In Puppeteer the robot is written in code. In UiPath it's a list of boxes. Each box is one step, and I showed it which button or field to use by pointing at the page.

**This is the first version: it looks up one caller.** Next it gets the whole list of calls, the card fee and the rule for unclear answers. Then the same [checker](../checks) grades both robots.

I built it with the help of Claude Code. It told me where to click, and it gave the steps clear names and tidied the project's files.

## What it does

| Step | What the robot does |
| --- | --- |
| 1 | Opens the [practice dispatch site](https://brunostuger.com/board) in Chrome |
| 2 to 4 | Types the practice name and password, and signs in |
| 5 and 6 | Types the phone number (213) 555-0112 and searches |
| 7 | Opens the job at the top of the list |
| 8 | Reads the status |
| 9 | Opens the payment |
| 10 and 11 | Reads the amount and how it was paid |
| 12 | Writes down what it found |

It ends with this line in Studio's Output panel:

```text
Completed, $169.95, paid by Card
```

It only reads. It never changes anything in the dispatch app.

## What it can't do yet

It opens the job at the top of the list without checking the date. That's right for this caller, who has one job. A caller with two jobs could get the wrong one, so the full version has to compare the dates first.

## Run it

You need UiPath Studio with a free Community account, and Chrome with UiPath's extension. I built and ran it on a Mac with an Apple chip, with Studio 27.0. I haven't tried it on Windows.

1. In Studio, open `project.json` from the `LookUpCallers` folder.
2. Click the run button and leave the mouse and keyboard alone until it's done.
3. Read the answer in the Output panel.

Two things that stopped me on the Mac:

- **The Chrome extension didn't install from UiPath Assistant** ("An unknown error occurred"). The Mac doesn't let other apps write in Chrome's folder. What worked: add the extension from the [Chrome Web Store](https://chromewebstore.google.com/detail/uipath-studio-web-automat/conkfbpnllelocpogdmbilgmnkabjfmf), then in Assistant choose "Current User (Native Messaging Host only)" and install that part.
- **Studio couldn't point at a full-screen Chrome window.** Take Chrome out of full screen first.

## What's in this folder

Everything is in `LookUpCallers/`, the project that Studio opens. Studio writes these files, so they aren't made for reading here.

| File or folder | What it is |
| --- | --- |
| `Main.xaml` | The robot: all its steps in order |
| `project.json` | The robot's name, its main file and the UiPath packages it uses |
| `project.uiproj` | A short summary of the project for Studio |
| `entry-points.json` | Tells UiPath which file to start with |
| `.objects/` | The buttons and fields I pointed at. Studio picks the folder names |
| `.settings/` | Studio's settings for the project, like how long to wait for a button (30 seconds) |
| `.project/` and `.tmh/` | Small files Studio makes for itself |

Studio also takes pictures of the screen while you build. Git skips them, because a picture can show other windows by accident.
