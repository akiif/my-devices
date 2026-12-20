// Rebuilds secrets/prices.json from the committed public/prices.enc.json, e.g. on a new machine.
// Device names are filled back in from src/data.
//
//   yarn prices:decrypt            refuses to overwrite an existing secrets/prices.json
//   yarn prices:decrypt --force    overwrites it
//
// The password comes from PRICES_PASSWORD in .env, or is asked for.

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { ENCRYPTED, PLAIN, ask, collectDevices, deriveKey, failWith } from "./prices-common.mjs";

const fail = failWith("decrypt-prices");

if (!existsSync(ENCRYPTED)) fail("public/prices.enc.json not found, nothing to decrypt.");
if (existsSync(PLAIN) && !process.argv.includes("--force")) {
  fail("secrets/prices.json already exists. Run with --force to overwrite it.");
}

const file = JSON.parse(readFileSync(ENCRYPTED, "utf8"));
const bytes = (b64) => new Uint8Array(Buffer.from(b64, "base64"));
const password = process.env.PRICES_PASSWORD || (await ask("Prices password: "));
const key = await deriveKey(password, bytes(file.salt), file.iterations, "decrypt");

let prices;
try {
  const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv: bytes(file.iv) }, key, bytes(file.data));
  prices = JSON.parse(new TextDecoder().decode(plain));
} catch {
  fail("Wrong password.");
}

const devices = collectDevices();
const out = {};
for (const [id, { amount, currency, ...details }] of Object.entries(prices)) {
  if (!devices.has(id)) console.warn(`decrypt-prices: "${id}" is no longer a device in src/data, keeping it anyway.`);
  out[id] = { name: devices.get(id) ?? "(unknown device)", amount, currency, ...details };
}

mkdirSync(dirname(PLAIN), { recursive: true });
writeFileSync(PLAIN, JSON.stringify(out, null, 2) + "\n");
console.log(`decrypt-prices: restored ${Object.keys(out).length} prices into secrets/prices.json.`);
