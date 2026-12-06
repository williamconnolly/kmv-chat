interface Part {
  sku: string;
  name: string;
}

interface Slot {
  id: string;
  label: string;
  parts: readonly Part[];
}

export const catalog = [
  {
    id: "cpu",
    label: "Processor",
    parts: [
      { sku: "cpu-atlas-560", name: "Atlas 560" },
      { sku: "cpu-atlas-760", name: "Atlas 760" },
      { sku: "cpu-atlas-340", name: "Atlas 340" },
      { sku: "cpu-atlas-580", name: "Atlas 580" },
      { sku: "cpu-atlas-790", name: "Atlas 790" },
      { sku: "cpu-atlas-860", name: "Atlas 860" },
      { sku: "cpu-atlas-940", name: "Atlas 940" },
      { sku: "cpu-atlas-980", name: "Atlas 980" },
    ],
  },
  {
    id: "gpu",
    label: "Graphics card",
    parts: [
      { sku: "gpu-prism-406", name: "Prism 406" },
      { sku: "gpu-prism-407", name: "Prism 407" },
      { sku: "gpu-prism-305", name: "Prism 305" },
      { sku: "gpu-prism-406x", name: "Prism 406 X" },
      { sku: "gpu-prism-408", name: "Prism 408" },
      { sku: "gpu-prism-409", name: "Prism 409" },
      { sku: "gpu-prism-507", name: "Prism 507" },
      { sku: "gpu-prism-509", name: "Prism 509" },
    ],
  },
  {
    id: "motherboard",
    label: "Motherboard",
    parts: [
      { sku: "board-vector-b650", name: "Vector B650" },
      { sku: "board-vector-b760", name: "Vector B760" },
      { sku: "board-vector-a620", name: "Vector A620" },
      { sku: "board-vector-b550", name: "Vector B550" },
      { sku: "board-vector-h770", name: "Vector H770" },
      { sku: "board-vector-x670", name: "Vector X670" },
      { sku: "board-vector-z790", name: "Vector Z790" },
      { sku: "board-vector-x870", name: "Vector X870" },
    ],
  },
  {
    id: "memory",
    label: "Memory",
    parts: [
      { sku: "ram-relay-16", name: "Relay 16 GB" },
      { sku: "ram-relay-32", name: "Relay 32 GB" },
      { sku: "ram-relay-8", name: "Relay 8 GB" },
      { sku: "ram-relay-24", name: "Relay 24 GB" },
      { sku: "ram-relay-48", name: "Relay 48 GB" },
      { sku: "ram-relay-64", name: "Relay 64 GB" },
      { sku: "ram-relay-96", name: "Relay 96 GB" },
      { sku: "ram-relay-128", name: "Relay 128 GB" },
    ],
  },
  {
    id: "storage",
    label: "Storage",
    parts: [
      { sku: "ssd-drift-1", name: "Drift SSD 1 TB" },
      { sku: "ssd-drift-2", name: "Drift SSD 2 TB" },
      { sku: "ssd-drift-500", name: "Drift SSD 500 GB" },
      { sku: "ssd-drift-4", name: "Drift SSD 4 TB" },
      { sku: "ssd-drift-8", name: "Drift SSD 8 TB" },
      { sku: "ssd-drift-pro-1", name: "Drift Pro SSD 1 TB" },
      { sku: "ssd-drift-pro-2", name: "Drift Pro SSD 2 TB" },
      { sku: "ssd-drift-pro-4", name: "Drift Pro SSD 4 TB" },
    ],
  },
  {
    id: "power",
    label: "Power supply",
    parts: [
      { sku: "psu-current-650", name: "Current 650 W" },
      { sku: "psu-current-750", name: "Current 750 W" },
      { sku: "psu-current-450", name: "Current 450 W" },
      { sku: "psu-current-550", name: "Current 550 W" },
      { sku: "psu-current-850", name: "Current 850 W" },
      { sku: "psu-current-1000", name: "Current 1000 W" },
      { sku: "psu-current-1200", name: "Current 1200 W" },
      { sku: "psu-current-1600", name: "Current 1600 W" },
    ],
  },
] as const satisfies readonly Slot[];

export type SlotId = (typeof catalog)[number]["id"];
export type Build = Partial<Record<SlotId, string>>;
