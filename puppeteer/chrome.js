// Opens Chrome the same way for every run, so the runs can be compared.
import puppeteer from "puppeteer";

// profile is the folder where Chrome keeps its settings. Without one it starts new and empty.
// show opens a window and slows each step down a little, so a person can follow.
export function openChrome({ profile, show = false } = {}) {
  return puppeteer.launch({
    headless: !show,
    slowMo: show ? 40 : 0,
    userDataDir: profile,
    defaultViewport: { width: 1280, height: 800 }, // wide enough to see every column of the list
    // Cloudflare counts the visitors of the practice site. A robot isn't a visitor, so this
    // Chrome can't find the counter's address.
    args: ["--host-resolver-rules=MAP static.cloudflareinsights.com ~NOTFOUND"],
  });
}
