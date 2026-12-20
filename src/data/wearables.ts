import type { Device } from "./types";

const wearables: Device[] = [
  {
    id: 1,
    name: "Mi Smart Band 5",
    released_date: "June 2020",
    purchased_date: "01/10/2020",
    acquired_year: 2020,
    price: { amount: 2498, currency: "INR" },
    specs: {
      display: "1.1\" AMOLED",
      features: [
        "Smart band",
        "126 x 294",
        "450 nits",
        "PAI",
        "11 sports modes",
        "125mAh · 14 days",
        "Magnetic charging",
        "5ATM",
        "Black",
      ],
    },
    link: "https://www.mi.com/in/mi-smart-band-5/",
    img: "/images/devices/wearables/mi-smart-band-5-black.webp",
  },
  {
    id: 2,
    name: "Xiaomi Smart Band 11",
    released_date: "September 2026",
    purchased_date: "19/12/2026",
    acquired_year: 2026,
    price: { amount: 198.55, currency: "SAR" },
    specs: {
      display: "1.72\" AMOLED",
      features: [
        "Smart band",
        "212 x 520",
        "2000 nits",
        "HyperOS",
        "233mAh · 21 days",
        "Magnetic charging",
        "5ATM",
        "Black",
      ],
    },
    link: "https://www.mi.com/global/product/xiaomi-smart-band-11/",
    img: "/images/devices/wearables/xiaomi-smart-band-11-black.webp",
  },
];

export default wearables;
