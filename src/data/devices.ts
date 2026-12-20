import consoles from "./consoles";
import keyboards from "./keyboards";
import laptops from "./laptops";
import monitors from "./monitors";
import phones from "./phones";
import tablets from "./tablets";
import wearables from "./wearables";
import type { Device } from "./types";

export type Category = "phones" | "tablets" | "laptops" | "consoles" | "monitors" | "keyboards" | "wearables";

export interface CategorizedDevice extends Device {
  category: Category;
}

export const categoryLabels: Record<Category, string> = {
  phones: "Phone",
  tablets: "Tablet",
  laptops: "Laptop",
  consoles: "Console",
  monitors: "Monitor",
  keyboards: "Keyboard",
  wearables: "Wearable",
};

const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

// Timestamp of a "dd/mm/yyyy", "27 September 2025" or "September 2025" date, or null if it isn't one.
function dateValue(value?: string): number | null {
  const numeric = value?.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (numeric) return Date.UTC(Number(numeric[3]), Number(numeric[2]) - 1, Number(numeric[1]));
  const written = value?.match(/^(?:(\d{1,2}) )?([A-Za-z]+) (\d{4})$/);
  const month = written ? months.indexOf(written[2].slice(0, 3)) : -1;
  if (!written || month < 0) return null;
  return Date.UTC(Number(written[3]), month, Number(written[1] ?? 1));
}

// Position within its own data file, used to break ties when sorting (later entries first).
const listOrder = new Map<string, number>();

function tag(list: Device[], category: Category): CategorizedDevice[] {
  return list.map((d, i) => {
    listOrder.set(d.id, i);
    return { ...d, category };
  });
}

export const devices: CategorizedDevice[] = [
  ...tag(phones, "phones"),
  ...tag(tablets, "tablets"),
  ...tag(laptops, "laptops"),
  ...tag(consoles, "consoles"),
  ...tag(monitors, "monitors"),
  ...tag(keyboards, "keyboards"),
  ...tag(wearables, "wearables"),
].sort(
  (a, b) =>
    b.acquired_year - a.acquired_year ||
    // Within a year newest purchase first; devices with no purchase date go after the dated ones.
    (dateValue(b.purchased_date) ?? -Infinity) - (dateValue(a.purchased_date) ?? -Infinity) ||
    listOrder.get(b.id)! - listOrder.get(a.id)!,
);

// Data mixes "dd/mm/yyyy" with free-form dates like "January 2024".
export function formatDate(value?: string): string | null {
  if (!value) return null;
  const m = value.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (!m) return value;
  return `${Number(m[1])} ${months[Number(m[2]) - 1]} ${m[3]}`;
}
