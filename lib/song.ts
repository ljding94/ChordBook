import type { Bass, Degree, Quality } from "./theory";

export const PART_LABELS = ["verse", "chorus", "bridge", "ending"] as const;
export type PartLabel = (typeof PART_LABELS)[number];

export type SavedStep = {
  degree: Degree;
  roman: string;
  quality: Quality;
  bass: Bass;
};

export type SongPart = {
  id: string;
  label: PartLabel;
  steps: SavedStep[];
};

const STORE_KEY = "chordbook-song";
const QUALITIES = new Set<Quality>([
  "maj",
  "min",
  "dim",
  "7",
  "maj7",
  "m7",
  "m9",
  "add9",
  "sus4",
  "m7b5",
]);

const EMPTY_PARTS: SongPart[] = [];
let parts: SongPart[] = EMPTY_PARTS;
let loaded = false;
const listeners = new Set<() => void>();

function validStep(value: unknown): value is SavedStep {
  if (!value || typeof value !== "object") return false;
  const step = value as SavedStep;
  return (
    step.degree >= 1 &&
    step.degree <= 7 &&
    typeof step.roman === "string" &&
    QUALITIES.has(step.quality) &&
    (step.bass === 1 || step.bass === 3 || step.bass === 5)
  );
}

function validPart(value: unknown): value is SongPart {
  if (!value || typeof value !== "object") return false;
  const part = value as SongPart;
  return (
    typeof part.id === "string" &&
    (PART_LABELS as readonly string[]).includes(part.label) &&
    Array.isArray(part.steps) &&
    part.steps.length > 0 &&
    part.steps.every(validStep)
  );
}

function persist() {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(parts));
  } catch {
    // Private mode can reject storage. The song still exists for this visit.
  }
  for (const listener of listeners) listener();
}

export function getSongSnapshot() {
  if (!loaded && typeof window !== "undefined") {
    loaded = true;
    try {
      const raw = JSON.parse(localStorage.getItem(STORE_KEY) || "[]") as unknown;
      const stored = Array.isArray(raw) ? raw.filter(validPart) : EMPTY_PARTS;
      parts = stored.length > 0 ? stored : EMPTY_PARTS;
    } catch {
      parts = EMPTY_PARTS;
    }
  }
  return parts;
}

export function getServerSong(): SongPart[] {
  return EMPTY_PARTS;
}

export function subscribeSong(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function addSongPart(steps: SavedStep[]) {
  const current = getSongSnapshot();
  const label = PART_LABELS[current.length % PART_LABELS.length];
  const id =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `part-${Date.now()}`;
  parts = [...current, { id, label, steps }];
  persist();
}

export function removeSongPart(id: string) {
  parts = getSongSnapshot().filter((part) => part.id !== id);
  persist();
}

export function cycleSongLabel(id: string) {
  parts = getSongSnapshot().map((part) => {
    if (part.id !== id) return part;
    const index = PART_LABELS.indexOf(part.label);
    return { ...part, label: PART_LABELS[(index + 1) % PART_LABELS.length] };
  });
  persist();
}

export function moveSongPart(id: string, direction: number) {
  const current = getSongSnapshot().slice();
  const index = current.findIndex((part) => part.id === id);
  const target = index + direction;
  if (index < 0 || target < 0 || target >= current.length) return;
  const [item] = current.splice(index, 1);
  current.splice(target, 0, item);
  parts = current;
  persist();
}
