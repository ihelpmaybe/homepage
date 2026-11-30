/**
 * Nav mark ↔ floating scene logo.
 * Module-level so R3F Scene and Nav stay in sync without a React context tree.
 */

export type MarkId = "brand" | "hex";

export const MARK_KEY = "ihmb-nav-mark";

export const MARKS = {
  brand: { src: "/nav-mark.png", alt: "ihelpmaybe" },
  hex: { src: "/nav-hex.png", alt: "HEX.COM" },
} as const;

let mark: MarkId = "brand";
const listeners = new Set<() => void>();

function readPersisted(): MarkId {
  if (typeof window === "undefined") return "brand";
  try {
    const saved = localStorage.getItem(MARK_KEY);
    if (saved === "hex" || saved === "brand") return saved;
  } catch {
    /* private mode */
  }
  return "brand";
}

/** html.mark-hex drives nav + hero wordmark colors (see base/shell/hero CSS). */
function applyMarkDom(id: MarkId) {
  if (typeof document === "undefined") return;
  document.documentElement.classList.toggle("mark-hex", id === "hex");
}

/** Call once on client — syncs localStorage into memory + notifies listeners. */
export function hydrateMark() {
  const next = readPersisted();
  const changed = next !== mark;
  mark = next;
  applyMarkDom(mark);
  if (changed) listeners.forEach((l) => l());
}

export function getMark(): MarkId {
  return mark;
}

export function setMark(next: MarkId) {
  if (mark === next) {
    applyMarkDom(next);
    return;
  }
  mark = next;
  if (typeof window !== "undefined") {
    try {
      localStorage.setItem(MARK_KEY, next);
    } catch {
      /* private mode */
    }
  }
  applyMarkDom(next);
  listeners.forEach((l) => l());
}

export function toggleMark(): MarkId {
  const next: MarkId = mark === "brand" ? "hex" : "brand";
  setMark(next);
  return next;
}

export function subscribeMark(cb: () => void) {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}
