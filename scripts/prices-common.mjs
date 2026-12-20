// Shared by encrypt-prices.mjs and decrypt-prices.mjs. The key derivation must match
// src/lib/prices.ts in the browser: PBKDF2-SHA256 turns the password into an AES-256-GCM key.

import { readdirSync, readFileSync } from "node:fs";
import { createInterface } from "node:readline";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

export const root = join(dirname(fileURLToPath(import.meta.url)), "..");
export const PLAIN = join(root, "secrets/prices.json");
export const ENCRYPTED = join(root, "public/prices.enc.json");
export const ITERATIONS = 600_000;

export async function deriveKey(password, salt, iterations, usage) {
  const material = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, [
    "deriveKey",
  ]);
  return crypto.subtle.deriveKey(
    { name: "PBKDF2", hash: "SHA-256", salt, iterations },
    material,
    { name: "AES-GCM", length: 256 },
    false,
    [usage],
  );
}

// Device id -> name, read from every data file in src/data.
export function collectDevices() {
  const devices = new Map();
  const dir = join(root, "src/data");
  for (const file of readdirSync(dir).filter((f) => f.endsWith(".ts"))) {
    const source = readFileSync(join(dir, file), "utf8");
    for (const [, id, name] of source.matchAll(/\bid: "([0-9a-f-]{36})",\s*name: "((?:[^"\\]|\\.)*)"/g)) {
      devices.set(id, JSON.parse(`"${name}"`));
    }
  }
  return devices;
}

// Reads a line from the terminal without echoing it.
export function ask(question) {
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

export function failWith(prefix) {
  return (message) => {
    console.error(`${prefix}: ${message}`);
    process.exit(1);
  };
}
