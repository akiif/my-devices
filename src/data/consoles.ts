import type { Device } from "./types";

const consoles: Device[] = [
  {
    id: "aabd0c4e-1a67-478e-838d-d489bbdca060",
    name: "PlayStation 2 Slim",
    released_date: "November 2007",
    acquired_year: 2010,
    specs: {
      processor: "Emotion Engine (MIPS R5900)",
      gpu: "Graphics Synthesizer",
      ram: "32MB",
    },
    link: "https://en.wikipedia.org/wiki/PlayStation_2",
    img: "/images/devices/consoles/playstation-2-slim.webp",
  },
  {
    id: "c53b52bf-a9d4-4cc8-9100-c62fe48fa9bd",
    name: "Xbox 360 S + Kinect",
    released_date: "June 2010",
    acquired_year: 2013,
    specs: {
      processor: "IBM Xenon tri-core 3.2GHz",
      gpu: "ATI Xenon",
      ram: "512MB",
      storage: ["250GB"],
    },
    link: "https://en.wikipedia.org/wiki/Xbox_360",
    img: "/images/devices/consoles/xbox-360-s.webp",
  },
];

export default consoles;
