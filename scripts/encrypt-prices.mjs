// Encrypts secrets/prices.json (gitignored) into public/prices.enc.json, which is safe to commit
// and deploy, and is decrypted in the browser by src/lib/prices.ts. A wrong password fails to decrypt.
//
//   yarn prices:encrypt                     asks for the password (twice)
//   PRICES_PASSWORD in .env (gitignored)    read automatically, no prompt
//
// secrets/prices.json maps device ids (the UUIDs in src/data) to prices:
//   { "<uuid>": { "name": "Some Phone", "amount": 1999, "currency": "INR" } }
// Optional: "estimated": true for a guessed amount, "note": "gift" for a short detail.
// "name" is only there to make the file readable and is dropped before encrypting.
// Lost it? `yarn prices:decrypt` rebuilds it from public/prices.enc.json.

import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { ENCRYPTED, ITERATIONS, PLAIN, ask, collectDevices, deriveKey, failWith } from "./prices-common.mjs";

const fail = failWith("encrypt-prices");

if (!existsSync(PLAIN)) {
  console.warn("encrypt-prices: secrets/prices.json not found, keeping the existing public/prices.enc.json.");
  process.exit(0);
}

const raw = JSON.parse(readFileSync(PLAIN, "utf8"));
const devices = collectDevices();
const prices = {};
for (const [id, { amount, currency, estimated, note }] of Object.entries(raw)) {
  if (!devices.has(id)) fail(`"${id}" in secrets/prices.json is not a device id in src/data.`);
  if (typeof amount !== "number" || !/^[A-Z]{3}$/.test(currency ?? "")) {
    fail(`"${id}" needs a numeric amount and a 3-letter currency code like "INR".`);
  }
  if (estimated !== undefined && typeof estimated !== "boolean") fail(`"${id}": "estimated" must be true or false.`);
  if (note !== undefined && typeof note !== "string") fail(`"${id}": "note" must be text.`);
  prices[id] = { amount, currency, ...(estimated && { estimated }), ...(note && { note }) };
}

let password = process.env.PRICES_PASSWORD;
if (!password) {
  password = await ask("Prices password: ");
  if ((await ask("Repeat password: ")) !== password) fail("Passwords don't match.");
}
if (password.length < 12) fail("Use a passphrase of at least 12 characters (e.g. 4-5 random words).");

const salt = crypto.getRandomValues(new Uint8Array(16));
const iv = crypto.getRandomValues(new Uint8Array(12));
const key = await deriveKey(password, salt, ITERATIONS, "encrypt");
const data = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, new TextEncoder().encode(JSON.stringify(prices)));

const b64 = (bytes) => Buffer.from(bytes).toString("base64");
writeFileSync(
  ENCRYPTED,
  JSON.stringify({ v: 1, iterations: ITERATIONS, salt: b64(salt), iv: b64(iv), data: b64(new Uint8Array(data)) }) + "\n",
);
console.log(`encrypt-prices: encrypted ${Object.keys(prices).length} prices into public/prices.enc.json.`);
