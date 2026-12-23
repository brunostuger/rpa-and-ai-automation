// Gets a bad day ready: a new Chrome profile (the folder where Chrome keeps its settings) with the
// practice site's switches flipped by hand, the way a visitor does it. The robot then opens that
// profile and isn't told, because nobody warns a robot before a software update.
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { openChrome } from "./chrome.js";

// Deletes a folder we made. Chrome can still be writing its last file, so it tries a few times.
export function deleteFolder(folder) {
  rmSync(folder, { recursive: true, force: true, maxRetries: 5 });
}

// Gives back the new profile's folder. switches is a list like ["slow-switch"]: the ids of the
// switches on the page.
export async function newProfile(site, switches) {
  const folder = mkdtempSync(join(tmpdir(), "practice-robot-"));
  try {
    await flip(folder, site, switches);
  } catch (error) {
    deleteFolder(folder);
    throw error;
  }
  return folder;
}

async function flip(folder, site, switches) {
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
      const on = await page.locator(`#${name}`).setVisibility("visible").map((box) => box.checked).wait();
      if (on !== switches.includes(name)) throw new Error(`The profile didn't keep ${name}.`);
    }
  } finally {
    await browser.close();
  }
}
