/** Static creed copy only — never pipe CMS / user text in here. */

export type SeqPart = { text: string; accent?: boolean };
export type SeqItem = { kind: "brand" | "line"; parts: SeqPart[] };

export const SEQUENCE: SeqItem[] = [
  {
    kind: "brand",
    parts: [{ text: "ihelp", accent: true }, { text: "maybe" }],
  },
  {
    kind: "line",
    parts: [
      { text: "Sovereignty through " },
      { text: "decentralization.", accent: true },
    ],
  },
  {
    kind: "line",
    parts: [
      { text: "Money backed by " },
      { text: "time.", accent: true },
    ],
  },
];

export const SPLASH_SPEED = 0.85;
