import type { Device } from "./types";

const keyboards: Device[] = [
  {
    id: 1,
    name: "AULA F87 (White Navy)",
    released_date: "2024",
    purchased_date: "02/05/2025",
    acquired_year: 2025,
    specs: {
      features: [
        "Mechanical",
        "TKL · 87 keys",
        "Gasket mount",
        "Hot-swappable",
        "LEOBOG Graywood V3 linear",
        "PBT keycaps",
        "Tri-mode wireless",
        "4000mAh",
        "RGB",
      ],
    },
    link: "https://www.aulastar.com/mechanical-keyboard/956.html",
    img: "/images/devices/keyboards/aula-f87-white-navy.webp",
  },
  {
    id: 2,
    name: "Epomaker TH99 Pro (Black)",
    released_date: "January 2026",
    purchased_date: "21/11/2026",
    acquired_year: 2026,
    specs: {
      features: [
        "Mechanical",
        "96% · 98 keys",
        "Gasket mount",
        "Hot-swappable 5-pin",
        "Sea Salt Silent V2 linear",
        "PBT keycaps",
        "Tri-mode wireless",
        "10000mAh",
        "1.06\" screen",
        "Volume knob",
      ],
    },
    link: "https://epomaker.com/products/epomaker-th99-pro",
    img: "/images/devices/keyboards/epomaker-th99-pro-black.webp",
  },
];

export default keyboards;
