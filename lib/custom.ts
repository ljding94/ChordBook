import { DEGREE_ROMAN, type Degree } from "./theory.ts";

export type CustomStep = {
  degree: Degree;
  roman: string;
};

export type CustomProgression = {
  id: string;
  name: string;
  steps: CustomStep[];
};

const STORE_KEY = "chordbook-custom";
const MAX_STEPS = 8;
const EMPTY: CustomProgression[] = [];

let items: CustomProgression[] = EMPTY;
let loaded = false;
const listeners = new Set<() => void>();

function isDegree(value: unknown): value is Degree {
  return value === 1 || value === 2 || value === 3 || value === 4 || value === 5 || value === 6 || value === 7;
}

export function sanitizeCustom(value: unknown): CustomProgression | null {
  if (!value || typeof value !== "object") return null;
  const item = value as CustomProgression;
  if (typeof item.id !== "string" || !item.id.startsWith("mine-")) return null;
  if (!Array.isArray(item.steps) || item.steps.length < 2 || item.steps.length > MAX_STEPS) return null;
  const steps: CustomStep[] = [];
  for (const step of item.steps) {
    if (!step || !isDegree(step.degree)) return null;
    steps.push({ degree: step.degree, roman: DEGREE_ROMAN[step.degree] });
  }
  const name = typeof item.name === "string" ? item.name.trim().slice(0, 24) : "";
  return { id: item.id, name, steps };
}

function persist() {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(items));
  } catch {
    // Private mode can reject storage. The list still exists for this visit.
  }
  for (const listener of listeners) listener();
}

export function getCustomSnapshot() {
  if (!loaded && typeof window !== "undefined") {
    loaded = true;
    try {
      const raw = JSON.parse(localStorage.getItem(STORE_KEY) || "[]") as unknown;
      const stored = Array.isArray(raw) ? raw.flatMap((item) => {
        const clean = sanitizeCustom(item);
        return clean ? [clean] : [];
      }) : EMPTY;
      items = stored.length > 0 ? stored : EMPTY;
    } catch {
      items = EMPTY;
    }
  }
  return items;
}

export function getServerCustom(): CustomProgression[] {
  return EMPTY;
}

export function subscribeCustom(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function hasCustomId(id: string) {
  return getCustomSnapshot().some((item) => item.id === id);
}

export function stepsFromDegrees(degrees: Degree[]) {
  return degrees.slice(0, MAX_STEPS).map((degree) => ({ degree, roman: DEGREE_ROMAN[degree] }));
}

export function addCustom(name: string, degrees: Degree[]) {
  const steps = stepsFromDegrees(degrees);
  const id = `mine-${typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : Date.now()}`;
  const next = sanitizeCustom({ id, name, steps });
  if (!next) return "";
  items = [...getCustomSnapshot(), next];
  persist();
  return id;
}

export function updateCustom(id: string, name: string, degrees: Degree[]) {
  const steps = stepsFromDegrees(degrees);
  items = getCustomSnapshot().map((item) => {
    if (item.id !== id) return item;
    return sanitizeCustom({ id, name, steps }) ?? item;
  });
  persist();
}

export function removeCustom(id: string) {
  items = getCustomSnapshot().filter((item) => item.id !== id);
  persist();
}
