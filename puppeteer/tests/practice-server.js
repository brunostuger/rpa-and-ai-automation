// A small web server for the tests: hands out ../../practice-site at /board/, with the same
// security rules as the real address, so the tests never touch the live site.
import { readFileSync, readdirSync } from "node:fs";
import { createServer } from "node:http";
import { extname } from "node:path";

const SITE = new URL("../../practice-site/", import.meta.url);
const KINDS = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".woff2": "font/woff2", ".ico": "image/x-icon" };

// The files are listed once at the start, so an address can only ever open one of these.
const FILES = new Set(readdirSync(SITE, { recursive: true }).filter((file) => extname(file) in KINDS));
const RULES = readFileSync(new URL("_headers", SITE), "utf8")
  .split("\n").filter((line) => line.startsWith("  ")).map((line) => line.trim().split(/: (.+)/).slice(0, 2));

// Starts the server and gives back its address. changes can alter a file on its way out, like
// { "logic.js": (code) => code.replace("Card", "Visa") }, to see what the robot does then.
export async function startPracticeSite(changes = {}) {
  const server = createServer((request, response) => {
    const path = new URL(request.url, "http://localhost").pathname.replace(/^\/board\//, "") || "index";
    const file = [path, `${path}.html`].find((name) => FILES.has(name));
    if (!file) return response.writeHead(404).end();
    const content = readFileSync(new URL(file, SITE));
    for (const [name, value] of RULES) response.setHeader(name, value);
    response.setHeader("Content-Type", KINDS[extname(file)]);
    response.end(file in changes ? changes[file](content.toString()) : content);
  });
  await new Promise((ready) => server.listen(0, "127.0.0.1", ready));
  return {
    address: `http://127.0.0.1:${server.address().port}/board/`,
    stop: () => { server.close(); server.closeAllConnections(); },
  };
}
