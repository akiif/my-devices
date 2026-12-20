// Encrypts secrets/prices.json (gitignored) into public/prices.enc.json, which is safe to commit
// and deploy. Uses only Node's built-in Web Crypto, matching src/lib/prices.ts in the browser:
// PBKDF2-SHA256 turns the password into an AES-256-GCM key; a wrong password fails to decrypt.
//
//   yarn prices:encrypt                     asks for the password (twice)
//   PRICES_PASSWORD in .env (gitignored)    read automatically, no prompt
//
// secrets/prices.json maps device ids (the UUIDs in src/data) to prices:
//   { "<uuid>": { "name": "Some Phone", "amount": 1999, "currency": "INR" } }
// "name" is only there to make the file readable and is dropped before encrypting.

import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { createInterface } from "node:readline";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const SOURCE = join(root, "secrets/prices.json");
const TARGET = join(root, "public/prices.enc.json");
const ITERATIONS = 600_000;

if (!existsSync(SOURCE)) {
  console.warn(`encrypt-prices: ${SOURCE} not found, keeping the existing public/prices.enc.json.`);
  process.exit(0);
}

const raw = JSON.parse(readFileSync(SOURCE, "utf8"));
const deviceIds = collectDeviceIds();
const prices = {};
for (const [id, { amount, currency }] of Object.entries(raw)) {
  if (!deviceIds.has(id)) fail(`"${id}" in secrets/prices.json is not a device id in src/data.`);
  if (typeof amount !== "number" || !/^[A-Z]{3}$/.test(currency ?? "")) {
    fail(`"${id}" needs a numeric amount and a 3-letter currency code like "INR".`);
  }
  prices[id] = { amount, currency };
}

let password = process.env.PRICES_PASSWORD;
if (!password) {
  password = await ask("Prices password: ");
  if ((await ask("Repeat password: ")) !== password) fail("Passwords don't match.");
}
if (password.length < 12) fail("Use a passphrase of at least 12 characters (e.g. 4-5 random words).");

const salt = crypto.getRandomValues(new Uint8Array(16));
const iv = crypto.getRandomValues(new Uint8Array(12));
const material = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, [
  "deriveKey",
]);
const key = await crypto.subtle.deriveKey(
  { name: "PBKDF2", hash: "SHA-256", salt, iterations: ITERATIONS },
  material,
  { name: "AES-GCM", length: 256 },
  false,
  ["encrypt"],
);
const data = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, new TextEncoder().encode(JSON.stringify(prices)));

const b64 = (bytes) => Buffer.from(bytes).toString("base64");
writeFileSync(
  TARGET,
  JSON.stringify({ v: 1, iterations: ITERATIONS, salt: b64(salt), iv: b64(iv), data: b64(new Uint8Array(data)) }) + "\n",
);
console.log(`encrypt-prices: encrypted ${Object.keys(prices).length} prices into public/prices.enc.json.`);

function collectDeviceIds() {
  const ids = new Set();
  const dir = join(root, "src/data");
  for (const file of readdirSync(dir).filter((f) => f.endsWith(".ts"))) {
    const source = readFileSync(join(dir, file), "utf8");
    for (const [, id] of source.matchAll(/\bid: "([0-9a-f-]{36})"/g)) ids.add(id);
  }
  return ids;
}

// Reads a line from the terminal without echoing it.
function ask(question) {
  return new Promise((resolve) => {
    const rl = createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    rl._writeToOutput = (s) => {
      if (s.startsWith(question)) process.stdout.write(question);
    };
    rl.question(question, (answer) => {
      process.stdout.write("\n");
      rl.close();
      resolve(answer);
    });
  });
}

function fail(message) {
  console.error(`encrypt-prices: ${message}`);
  process.exit(1);
}
