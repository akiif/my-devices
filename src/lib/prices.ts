"use client";

import { useMemo, useSyncExternalStore } from "react";
import type { Price } from "@/data/types";
import { basePath } from "@/lib/site-config";

// Prices keyed by device id. Decrypted in the browser from public/prices.enc.json, which
// scripts/encrypt-prices.mjs writes; the two must agree on the format below.
export type Prices = Record<string, Price>;

interface Encrypted {
  v: 1;
  iterations: number;
  salt: string;
  iv: string;
  data: string;
}

const STORAGE_KEY = "my-devices:prices";
const listeners = new Set<() => void>();

const bytes = (b64: string) => Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));

// Resolves to the prices, or null when the password is wrong.
export async function unlockPrices(password: string): Promise<Prices | null> {
  const res = await fetch(`${basePath}/prices.enc.json`, { cache: "no-store" });
  if (!res.ok) throw new Error(`Couldn't load prices (${res.status}).`);
  const file: Encrypted = await res.json();

  const material = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, [
    "deriveKey",
  ]);
  const key = await crypto.subtle.deriveKey(
    { name: "PBKDF2", hash: "SHA-256", salt: bytes(file.salt), iterations: file.iterations },
    material,
    { name: "AES-GCM", length: 256 },
    false,
    ["decrypt"],
  );
  try {
    const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv: bytes(file.iv) }, key, bytes(file.data));
    const json = new TextDecoder().decode(plain);
    // Kept for this tab only, so a refresh stays unlocked and closing the tab locks again.
    sessionStorage.setItem(STORAGE_KEY, json);
    listeners.forEach((l) => l());
    return JSON.parse(json);
  } catch {
    return null; // AES-GCM rejects a key from the wrong password.
  }
}

export function lockPrices() {
  sessionStorage.removeItem(STORAGE_KEY);
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

// The unlocked prices, or null while locked (and always during prerendering).
export function usePrices(): Prices | null {
  const raw = useSyncExternalStore(
    subscribe,
    () => sessionStorage.getItem(STORAGE_KEY),
    () => null,
  );
  return useMemo(() => (raw ? (JSON.parse(raw) as Prices) : null), [raw]);
}

// "estimated" and the note, e.g. "estimated, gift", or "" when there are none.
export function priceDetails({ estimated, note }: Price): string {
  return [estimated && "estimated", note].filter(Boolean).join(", ");
}

export function formatPrice({ amount, currency }: Price): string {
  const fraction = Number.isInteger(amount) ? 0 : 2;
  return new Intl.NumberFormat(undefined, {
    style: "currency",
    currency,
    minimumFractionDigits: fraction,
    maximumFractionDigits: fraction,
  }).format(amount);
}
