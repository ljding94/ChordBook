import type { Instrument } from "./audio";
import { isPatternId, type PatternId } from "./groove";
import { isLang, type Lang } from "./i18n";
import { hasCustomId } from "./custom";
import { PROGRESSIONS, isKeyId, isPresetId, type KeyId, type PresetId } from "./theory";

export type Settings = {
  keyId: KeyId;
  progressionId: string;
  preset: PresetId;
  bpm: number;
  instrument: Instrument;
  metronome: boolean;
  volume: number;
  loopLimit: 0 | 4 | 8;
  lang: Lang;
  pattern: PatternId;
};

export const DEFAULT_SETTINGS: Settings = {
  keyId: "C",
  progressionId: "pop",
  preset: "triad",
  bpm: 76,
  instrument: "keys",
  metronome: true,
  volume: 0.85,
  loopLimit: 0,
  lang: "zh",
  pattern: "hold",
};

const STORE_KEY = "chordbook";

let current = DEFAULT_SETTINGS;
let loaded = false;
const listeners = new Set<() => void>();

function clampBpm(value: number) {
  if (!Number.isFinite(value)) return DEFAULT_SETTINGS.bpm;
  return Math.min(132, Math.max(52, Math.round(value)));
}

function loadSettings(): Settings {
  const params = new URLSearchParams(window.location.search);
  let stored: Partial<Settings> = {};
  try {
    stored = JSON.parse(localStorage.getItem(STORE_KEY) || "{}") as Partial<Settings>;
  } catch {
    stored = {};
  }
  const keyCandidate = params.get("k") || stored.keyId;
  const presetCandidate = params.get("v") || stored.preset;
  const progressionCandidate = params.get("p") || stored.progressionId;
  const loop = stored.loopLimit;
  return {
    keyId: isKeyId(keyCandidate) ? keyCandidate : DEFAULT_SETTINGS.keyId,
    preset: isPresetId(presetCandidate) ? presetCandidate : DEFAULT_SETTINGS.preset,
    progressionId:
      typeof progressionCandidate === "string" &&
      (PROGRESSIONS.some((item) => item.id === progressionCandidate) || hasCustomId(progressionCandidate))
        ? progressionCandidate
        : DEFAULT_SETTINGS.progressionId,
    bpm: clampBpm(Number(params.get("bpm") || stored.bpm)),
    instrument: stored.instrument === "guitar" ? "guitar" : "keys",
    metronome: stored.metronome !== false,
    volume:
      typeof stored.volume === "number"
        ? Math.min(1, Math.max(0, stored.volume))
        : DEFAULT_SETTINGS.volume,
    loopLimit: loop === 4 || loop === 8 ? loop : 0,
    lang: isLang(stored.lang) ? stored.lang : DEFAULT_SETTINGS.lang,
    pattern: isPatternId(stored.pattern) ? stored.pattern : DEFAULT_SETTINGS.pattern,
  };
}

export function getSettingsSnapshot() {
  if (!loaded && typeof window !== "undefined") {
    current = loadSettings();
    loaded = true;
  }
  return current;
}

export function getServerSettings() {
  return DEFAULT_SETTINGS;
}

export function subscribeSettings(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function updateSettings(patch: Partial<Settings>) {
  current = { ...getSettingsSnapshot(), ...patch };
  loaded = true;
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(current));
  } catch {
    // Private mode can reject storage; the page still works for this visit.
  }
  const params = new URLSearchParams();
  params.set("p", current.progressionId);
  params.set("k", current.keyId);
  params.set("v", current.preset);
  params.set("bpm", String(current.bpm));
  window.history.replaceState(null, "", `?${params.toString()}`);
  for (const listener of listeners) listener();
}
