// Entry program for boost-x-daily-20261213-2000 on make.fun.
// The scored entry is the four quote posts named in POSTS.json; this
// program only checks that hand-in list is sane and copies it out.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const botDir = process.env.MAKEFUN_BOT_DIR
  ? resolve(process.env.MAKEFUN_BOT_DIR)
  : here;
const outDir = process.env.MAKEFUN_OUTPUT_DIR
  ? resolve(process.env.MAKEFUN_OUTPUT_DIR)
  : "/output";

function die(reason: string): never {
  console.error("boost entry: " + reason);
  process.exit(1);
}

const raw = (() => {
  try {
    return readFileSync(join(botDir, "POSTS.json"), "utf8");
  } catch {
    return die("POSTS.json is missing from the bot directory");
  }
})();

let list: unknown;
try {
  list = (JSON.parse(raw) as { posts?: unknown }).posts;
} catch {
  die("POSTS.json does not parse as JSON");
}

if (!Array.isArray(list) || list.length === 0 || list.length > 4) {
  die("expected between one and four post addresses");
}

const shape = /^https:\/\/(?:x|twitter)\.com\/([A-Za-z0-9_]{1,15})\/status\/([0-9]+)$/;
let owner = "";
const ids = new Set<string>();
for (const item of list) {
  if (typeof item !== "string") die("every address must be text");
  const m = shape.exec(item);
  if (!m) die("bad post address: " + item);
  if (owner === "") owner = m[1].toLowerCase();
  if (m[1].toLowerCase() !== owner) die("posts must share one account");
  if (owner === "makefunai") die("posts cannot come from make.fun itself");
  if (ids.has(m[2])) die("duplicate post id " + m[2]);
  ids.add(m[2]);
}

mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "POSTS.json"), raw);
