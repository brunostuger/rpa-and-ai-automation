// Gets a bad day ready: a new Chrome profile (the folder where Chrome keeps its settings) with the
// practice site's switches flipped by hand, the way a visitor does it. The robot then opens that
// profile and isn't told, because nobody warns a robot before a software update.
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { openChrome } from "./chrome.js";

// switches is a list like ["slow-switch"]. The names are the ids of the switches on the page.
export async function newProfile(site, switches) {
  const folder = mkdtempSync(join(tmpdir(), "practice-robot-"));
  const flipped = (page, name) => page.locator(`#${name}`).setVisibility("visible").map((box) => box.checked).wait();

  let browser = await openChrome({ profile: folder });
  try {
    const page = await browser.newPage();
    await page.goto(site);
    for (const name of switches) {
      // The page loads again after each flip, so wait for that before the next one.
      await Promise.all([page.waitForNavigation(), page.locator(`#${name}`).setVisibility("visible").click()]);
    }
  } finally {
    await browser.close();
  }

  // Close Chrome and look again: did the profile really keep the switches?
  browser = await openChrome({ profile: folder });
  try {
    const page = await browser.newPage();
    await page.goto(site);
    for (const name of ["slow-switch", "look-switch"]) {
      if ((await flipped(page, name)) !== switches.includes(name)) throw new Error(`The profile didn't keep ${name}.`);
    }
  } finally {
    await browser.close();
  }
  return folder;
}
