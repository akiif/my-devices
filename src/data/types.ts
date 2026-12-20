export interface DeviceSpecs {
  processor?: string;
  gpu?: string;
  ram?: string;
  storage?: string[];
  display?: string;
  camera?: string;
  switches?: string;
  // Free-form extras shown as chips, for specs that don't fit the fields above (e.g. monitors).
  features?: string[];
  spec_sheet_url?: string;
}

// What was paid, in the currency it was paid in (ISO 4217 code, e.g. "INR", "SAR").
// Never stored on Device: prices live in the gitignored secrets/prices.json and ship only
// encrypted (public/prices.enc.json), decrypted in the browser on the /prices page.
export interface Price {
  amount: number;
  currency: string;
  // True when the amount is a guess rather than what was actually paid.
  estimated?: boolean;
  // A short detail shown next to the price, e.g. "hand-me-down" or "gift".
  note?: string;
}

export interface Device {
  // A random UUID (crypto.randomUUID()), unique across every category. Prices are keyed by it.
  id: string;
  name: string;
  purchased_date?: string;
  released_date?: string;
  acquired_year: number;
  usedTill?: string;
  note?: string;
  specs?: DeviceSpecs;
  link: string;
  img: string;
}
