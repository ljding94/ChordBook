"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { GuitarDiagram } from "@/components/guitar-diagram";
import { Piano } from "@/components/piano";
import { SongBin } from "@/components/song-bin";
import { StandMode } from "@/components/stand-mode";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import {
  addCustom,
  getCustomSnapshot,
  getServerCustom,
  removeCustom,
  subscribeCustom,
  updateCustom,
  type CustomProgression,
} from "@/lib/custom";
import { PATTERNS } from "@/lib/groove";
import { copyOf, textFeel, textPreset, textProgression } from "@/lib/i18n";
import {
  getServerSettings,
  getSettingsSnapshot,
  subscribeSettings,
  updateSettings,
} from "@/lib/settings";
import {
  addSongPart,
  cycleSongLabel,
  getServerSong,
  getSongSnapshot,
  moveSongPart,
  removeSongPart,
  subscribeSong,
  type SavedStep,
} from "@/lib/song";
import {
  COLOR_SWAPS,
  COMMON_DEGREES,
  DEGREE_ROMAN,
  FEEL,
  KEYS,
  PRESETS,
  PROGRESSIONS,
  alternativesFor,
  chordSymbol,
  choiceFor,
  cycleOptions,
  getKey,
  naturalQuality,
  pretty,
  progressionById,
  realizeProgression,
  realizeStep,
  type Bass,
  type Degree,
  type PresetId,
  type Progression,
  type Quality,
  type VoicingChoice,
} from "@/lib/theory";
import { usePlayer } from "@/lib/use-player";
import { cn } from "@/lib/utils";

type ArrStep = {
  degree: Degree;
  roman: string;
  locked?: Quality;
  quality: Quality;
  bass: Bass;
};

function freshArrangement(progression: Progression, preset: PresetId): ArrStep[] {
  return progression.steps.map((step) => {
    const choice = choiceFor(step, preset);
    return {
      degree: step.degree,
      roman: step.roman,
      locked: step.quality,
      quality: choice.quality,
      bass: choice.bass,
    };
  });
}

function nearestSlot(x: number, y: number, origins: DOMRect[], fallback: number) {
  let best = fallback;
  let bestDist = Number.POSITIVE_INFINITY;
  for (let i = 0; i < origins.length; i++) {
    const rect = origins[i];
    if (!rect || rect.width === 0) continue;
    const dx = x - (rect.left + rect.width / 2);
    const dy = y - (rect.top + rect.height / 2);
    const dist = dx * dx + dy * dy;
    if (dist < bestDist) {
      bestDist = dist;
      best = i;
    }
  }
  return best;
}

function shiftSiblings(from: number, to: number, origins: DOMRect[], nodes: (HTMLDivElement | null)[]) {
  for (let i = 0; i < origins.length; i++) {
    const node = nodes[i];
    if (!node || i === from) continue;
    let dest = i;
    if (from < to && i > from && i <= to) dest = i - 1;
    else if (from > to && i >= to && i < from) dest = i + 1;
    const dx = origins[dest].left - origins[i].left;
    const dy = origins[dest].top - origins[i].top;
    node.style.position = "relative";
    node.style.zIndex = "1";
    node.style.transform = dx || dy ? `translate(${dx}px, ${dy}px)` : "";
  }
}

function realizeArrangement(keyId: Parameters<typeof realizeStep>[0], steps: ArrStep[] | SavedStep[]) {
  return steps.map((step) =>
    realizeStep(
      keyId,
      { degree: step.degree, roman: step.roman },
      { quality: step.quality, bass: step.bass },
    ),
  );
}

export function Studio() {
  const settings = useSyncExternalStore(subscribeSettings, getSettingsSnapshot, getServerSettings);
  const parts = useSyncExternalStore(subscribeSong, getSongSnapshot, getServerSong);
  const customs = useSyncExternalStore(subscribeCustom, getCustomSnapshot, getServerCustom);
  const { keyId, progressionId, preset, bpm, instrument, metronome, volume, loopLimit, lang, pattern } =
    settings;
  const copy = copyOf(lang);
  const [edited, setEdited] = useState<ArrStep[] | null>(null);
  const [editKey, setEditKey] = useState("");
  const [selected, setSelected] = useState(0);
  const [stand, setStand] = useState(false);
  const [songMode, setSongMode] = useState(false);
  const [spotlight, setSpotlight] = useState<ReturnType<typeof realizeStep> | null>(null);
  const [draft, setDraft] = useState<{ id: string | null; name: string; degrees: Degree[] } | null>(null);
  const cardRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const cardNodes = useRef<(HTMLDivElement | null)[]>([]);
  const arrangementRef = useRef<ArrStep[]>([]);
  const suppressClick = useRef(false);

  const progression = useMemo(() => {
    const mine = customs.find((item) => item.id === progressionId);
    if (!mine) return progressionById(progressionId);
    return {
      id: mine.id,
      index: 0,
      name: mine.name,
      mood: "",
      blurb: "",
      steps: mine.steps,
      shelf: "custom" as const,
    };
  }, [customs, progressionId]);
  const base = useMemo(() => freshArrangement(progression, preset), [progression, preset]);
  const dirty = Boolean(edited && editKey === progression.id);
  const arrangement = dirty && edited ? edited : base;
  arrangementRef.current = arrangement;
  const loopChords = useMemo(
    () => realizeArrangement(keyId, arrangement),
    [arrangement, keyId],
  );
  const songChords = useMemo(
    () => parts.flatMap((part) => realizeArrangement(keyId, part.steps)),
    [keyId, parts],
  );
  const songGroups = useMemo(() => {
    let offset = 0;
    return parts.map((part) => {
      const chords = realizeArrangement(keyId, part.steps);
      const start = offset;
      offset += chords.length;
      return { part, chords, start };
    });
  }, [keyId, parts]);
  const chords = songMode && songChords.length > 0 ? songChords : loopChords;
  const route = songMode ? `song|${parts.map((part) => part.id).join(",")}|${keyId}` : `loop|${progression.id}|${keyId}`;
  const player = usePlayer({
    chords,
    bpm,
    instrument,
    metronome,
    loopLimit,
    pattern,
    route,
    volume,
  });

  useEffect(() => {
    document.documentElement.lang = lang === "zh" ? "zh-CN" : "en";
  }, [lang]);

  useEffect(() => {
    if (!stand) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [stand]);

  useEffect(() => {
    if (player.playing) setSpotlight(null);
  }, [player.playing]);

  useEffect(() => {
    if (parts.length === 0) setSongMode(false);
  }, [parts.length]);

  const displayIndex = player.playing ? player.cursor.index : selected;
  const safeIndex = Math.min(displayIndex, Math.max(0, chords.length - 1));
  const current = chords[safeIndex] ?? chords[0];
  const upcoming = chords[(safeIndex + 1) % Math.max(chords.length, 1)] ?? current;
  const shown = !player.playing && spotlight ? spotlight : current;

  useEffect(() => {
    cardRefs.current[safeIndex]?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [safeIndex, songMode]);

  const clearDone = player.clearDone;
  const togglePlayback = player.toggle;
  const selectProgression = useCallback(
    (id: string) => {
      updateSettings({ progressionId: id });
      setEdited(null);
      setSelected(0);
      setSpotlight(null);
      setSongMode(false);
      setDraft(null);
      clearDone();
    },
    [clearDone],
  );

  const shift = useCallback(
    (direction: number) => {
      const classics = PROGRESSIONS.filter((item) => item.shelf !== "alt");
      const index = classics.findIndex((item) => item.id === progressionId);
      const next = classics[(Math.max(index, 0) + direction + classics.length) % classics.length];
      selectProgression(next.id);
    },
    [progressionId, selectProgression],
  );

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const typing = target?.closest("input, textarea, select, [data-slot='slider']");
      if (event.key === "Escape") setStand(false);
      if (typing) return;
      if (target?.closest("button, a") && event.code === "Space") return;
      if (event.code === "Space") {
        event.preventDefault();
        togglePlayback();
      } else if (event.code === "ArrowRight") {
        event.preventDefault();
        shift(1);
      } else if (event.code === "ArrowLeft") {
        event.preventDefault();
        shift(-1);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [shift, togglePlayback]);

  function commit(next: ArrStep[]) {
    setEdited(next);
    setEditKey(progression.id);
    setSpotlight(null);
    setSongMode(false);
  }

  function reorder(from: number, to: number) {
    if (songMode || from === to) return;
    const current = arrangementRef.current.slice();
    if (from < 0 || to < 0 || from >= current.length || to >= current.length) return;
    const [item] = current.splice(from, 1);
    current.splice(to, 0, item);
    arrangementRef.current = current;
    commit(current);
    setSelected(to);
  }

  function clearDragStyles() {
    for (const node of cardNodes.current) {
      if (!node) continue;
      node.style.transform = "";
      node.style.zIndex = "";
      node.style.boxShadow = "";
      node.style.transition = "";
      node.style.position = "";
      node.style.cursor = "";
    }
  }

  function onCardPointerDown(index: number, event: ReactPointerEvent<HTMLDivElement>) {
    if (songMode || event.button !== 0) return;
    const startX = event.clientX;
    const startY = event.clientY;
    const pointerId = event.pointerId;
    let dragging = false;
    let to = index;
    let origins: DOMRect[] = [];
    let mark: HTMLDivElement | null = null;

    const moveMark = () => {
      const row = cardNodes.current[index]?.parentElement;
      const slot = origins[to];
      if (!row || !slot || !mark) return;
      const rowBox = row.getBoundingClientRect();
      mark.style.left = `${slot.left - rowBox.left}px`;
      mark.style.top = `${slot.top - rowBox.top}px`;
      mark.style.width = `${slot.width}px`;
      mark.style.height = `${slot.height}px`;
    };

    const finish = (ev: PointerEvent) => {
      if (ev.pointerId !== pointerId) return;
      window.removeEventListener("pointermove", movePointer);
      window.removeEventListener("pointerup", finish);
      window.removeEventListener("pointercancel", finish);
      mark?.remove();
      clearDragStyles();
      if (dragging) {
        suppressClick.current = true;
        reorder(index, to);
      }
    };

    const movePointer = (ev: PointerEvent) => {
      if (ev.pointerId !== pointerId) return;
      const dx = ev.clientX - startX;
      const dy = ev.clientY - startY;
      if (!dragging) {
        if (Math.hypot(dx, dy) < 8) return;
        dragging = true;
        origins = cardNodes.current.map((node) => node?.getBoundingClientRect() ?? new DOMRect());
        const row = cardNodes.current[index]?.parentElement;
        if (row) {
          mark = document.createElement("div");
          mark.style.position = "absolute";
          mark.style.zIndex = "0";
          mark.style.borderRadius = "16px";
          mark.style.border = "1.5px dashed #c4842a";
          mark.style.background = "rgba(224,160,58,0.16)";
          mark.style.pointerEvents = "none";
          mark.style.transition = "left 180ms ease, top 180ms ease";
          row.appendChild(mark);
          moveMark();
        }
        for (const node of cardNodes.current) {
          if (!node) continue;
          node.style.transition = "transform 180ms ease";
        }
        const handle = cardNodes.current[index];
        try {
          handle?.setPointerCapture(pointerId);
        } catch {
          // A pointer that is already gone cannot be captured. The window listeners still track it.
        }
      }
      const dragged = cardNodes.current[index];
      if (dragged) {
        dragged.style.transition = "none";
        dragged.style.position = "relative";
        dragged.style.zIndex = "5";
        dragged.style.cursor = "grabbing";
        dragged.style.boxShadow = "0 20px 36px -16px rgba(28,23,18,0.5)";
        dragged.style.transform = `translate(${dx}px, ${dy - 10}px) scale(1.04)`;
      }
      to = nearestSlot(ev.clientX, ev.clientY, origins, index);
      shiftSiblings(index, to, origins, cardNodes.current);
      moveMark();
    };

    window.addEventListener("pointermove", movePointer);
    window.addEventListener("pointerup", finish);
    window.addEventListener("pointercancel", finish);
  }

  function onChord(index: number) {
    setSelected(index);
    setSpotlight(null);
    const chord = chords[index];
    if (chord) player.preview(chord);
  }

  function onPick(index: number, choice: VoicingChoice) {
    const step = arrangement[index];
    if (!step || songMode) return;
    if (step.quality === choice.quality && step.bass === choice.bass) {
      onChord(index);
      return;
    }
    const next = arrangement.slice();
    next[index] = { ...step, quality: choice.quality, bass: choice.bass };
    commit(next);
    setSelected(index);
    player.preview(realizeStep(keyId, { degree: step.degree, roman: step.roman }, choice));
  }

  function onPreset(id: PresetId) {
    const next = arrangement.map((step) => {
      const choice = choiceFor(
        { degree: step.degree, roman: step.roman, quality: step.locked },
        id,
      );
      return { ...step, quality: choice.quality, bass: choice.bass };
    });
    updateSettings({ preset: id });
    commit(next);
  }

  function savePart() {
    addSongPart(
      arrangement.map((step) => ({
        degree: step.degree,
        roman: step.roman,
        quality: step.quality,
        bass: step.bass,
      })),
    );
  }

  function playSong() {
    if (parts.length === 0) return;
    setSpotlight(null);
    setSongMode(true);
    setSelected(0);
    if (!player.playing) player.toggle();
  }

  const progressionText =
    progression.shelf === "custom"
      ? {
          name: progression.name || copy.defaultMine(1),
          mood: copy.customMood,
          blurb: copy.customBlurb,
        }
      : textProgression(lang, progression);

  function saveDraft() {
    if (!draft || draft.degrees.length < 2) return;
    const name = draft.name.trim() || copy.defaultMine(customs.length + (draft.id ? 0 : 1));
    if (draft.id) updateCustom(draft.id, name, draft.degrees);
    const id = draft.id || addCustom(name, draft.degrees);
    if (id) selectProgression(id);
  }

  function beginDraft(existing?: CustomProgression) {
    setSongMode(false);
    setDraft(
      existing
        ? { id: existing.id, name: existing.name, degrees: existing.steps.map((step) => step.degree) }
        : { id: null, name: "", degrees: [] },
    );
  }

  function forgetCustom(id: string) {
    removeCustom(id);
    if (progressionId === id) selectProgression("pop");
  }
  const recipes = PRESETS.map((item) => ({
    ...item,
    ...textPreset(lang, item),
    symbols: realizeProgression(progression, keyId, item.id).map((chord) => pretty(chord.symbol)),
  }));
  const recipesMatch = recipes.every((item) => item.symbols.join("|") === recipes[0]?.symbols.join("|"));
  const key = getKey(keyId);
  const partSymbols = songGroups.map((group) => group.chords.map((chord) => pretty(chord.symbol)));
  const notice =
    player.audioError === "no-audio"
      ? copy.noAudio
      : player.doneMessage.startsWith("done:")
        ? copy.done(Number(player.doneMessage.slice(5)))
        : "";

  function chordFace(
    chord: (typeof chords)[number],
    index: number,
    editedMark: boolean,
    draggable: boolean,
    colors: { symbol: string; choice: VoicingChoice; active: boolean; isDefault: boolean }[] | null,
  ) {
    const active = index === safeIndex && !spotlight;
    const minor = chord.quality === "min" || chord.quality.startsWith("m");
    return (
      <div
        key={index}
        ref={(node) => {
          if (draggable) cardNodes.current[index] = node;
        }}
        data-chord-index={draggable ? index : undefined}
        className={cn("w-[132px]", draggable && "touch-none cursor-grab")}
        onPointerDown={draggable ? (event) => onCardPointerDown(index, event) : undefined}
      >
        <Button
          ref={(node) => {
            cardRefs.current[index] = node;
          }}
          variant="outline"
          className={cn(
            "h-auto w-full flex-col items-start gap-1 whitespace-normal rounded-2xl px-3 py-3 text-left",
            draggable && "cursor-grab active:cursor-grabbing",
            minor && "bg-[#eef3f8]",
            active && "border-[#e0a03a] bg-[#fff8ec] shadow-[0_12px_30px_-20px_rgba(196,132,42,0.9)]",
          )}
          onClick={() => {
            if (suppressClick.current) {
              suppressClick.current = false;
              return;
            }
            onChord(index);
          }}
          aria-pressed={active}
        >
          <span className="flex w-full items-center justify-between text-[11px] text-[#8a7b6b]">
            <span className="font-display text-base text-[#1c1712]">{chord.roman}</span>
            {chord.common ? <span className="text-[#2f6a4a]">{copy.common}</span> : <span />}
          </span>
          <span className="font-display text-[1.7rem] leading-none text-[#1c1712]">
            {pretty(chord.symbol)}
          </span>
          <span className="text-[11px] leading-4 text-[#6d6256]">
            {editedMark ? `${copy.changed} · ` : ""}
            {textFeel(lang, chord.degree, chord.feel)}
          </span>
        </Button>
        {colors ? (
          <div
            className="mt-1 flex flex-wrap gap-1"
            onPointerDown={(event) => event.stopPropagation()}
          >
            {colors.map((color) => (
              <button
                key={`${color.choice.quality}-${color.choice.bass}`}
                type="button"
                aria-pressed={color.active}
                aria-label={color.isDefault ? `${color.symbol}, ${copy.defaultColor}` : color.symbol}
                className={cn(
                  "inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 font-display text-[11px] leading-4",
                  color.active
                    ? "bg-[#fff8ec] text-[#1c1712] ring-1 ring-[#e0a03a]"
                    : "text-[#6d6256] hover:bg-[#fff8ec]",
                )}
                onClick={() => onPick(index, color.choice)}
              >
                {color.isDefault ? (
                  <span className="size-1.5 shrink-0 rounded-full bg-[#e0a03a]" aria-hidden />
                ) : null}
                {color.symbol}
              </button>
            ))}
          </div>
        ) : null}
      </div>
    );
  }

  return (
    <div className="min-h-full overflow-x-clip pb-28 lg:pb-10">
      <header className="mx-auto flex max-w-[1180px] items-end justify-between gap-4 px-4 pt-5 sm:px-6">
        <div>
          <p className="text-[11px] tracking-[0.28em] text-[#8a7b6b]">ChordBook</p>
          <h1 className="font-serif text-4xl leading-none text-[#1c1712]">{copy.title}</h1>
          <p className="mt-2 max-w-xl text-sm leading-6 text-[#5c5148]">{copy.tagline}</p>
        </div>
        <div className="flex shrink-0 gap-2">
          <Button
            variant="outline"
            className="h-10 px-3"
            aria-label={lang === "zh" ? "Switch to English" : "切换到中文"}
            onClick={() => updateSettings({ lang: lang === "zh" ? "en" : "zh" })}
          >
            {lang === "zh" ? "EN" : "中文"}
          </Button>
          <Button variant="outline" className="h-10 px-4" onClick={() => setStand(true)}>
            {copy.stand}
          </Button>
        </div>
      </header>

      <div className="mx-auto mt-5 grid min-w-0 max-w-[1180px] gap-5 px-4 sm:px-6 lg:grid-cols-[232px_minmax(0,1fr)_292px] lg:items-start">
        <aside className="order-2 min-w-0 lg:order-1">
          <section>
            <h2 className="text-xs tracking-[0.18em] text-[#8a7b6b]">{copy.progressions}</h2>
            <div className="mt-2 space-y-1">
              {PROGRESSIONS.filter((item) => item.shelf !== "alt").map((item) => {
                const text = textProgression(lang, item);
                const active = item.id === progression.id && !songMode;
                return (
                  <Button
                    key={item.id}
                    variant="ghost"
                    className={cn(
                      "h-auto w-full justify-start gap-3 whitespace-normal rounded-2xl px-2 py-2 text-left",
                      active && "bg-[#fffaf3]",
                    )}
                    onClick={() => selectProgression(item.id)}
                  >
                    <span className="w-5 shrink-0 font-display text-lg text-[#8a7b6b]">{item.index}</span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-baseline justify-between gap-2">
                        <span className="text-sm font-medium text-[#1c1712]">{text.name}</span>
                        <span className="text-[11px] text-[#8a7b6b]">{text.mood}</span>
                      </span>
                      <span className="mt-0.5 block font-display text-[11px] tracking-wide text-[#8a7b6b]">
                        {item.steps.map((step) => step.roman).join("  ")}
                      </span>
                    </span>
                  </Button>
                );
              })}
            </div>
            <div className="mt-4">
              <h3 className="text-xs tracking-[0.18em] text-[#8a7b6b]">{copy.mine}</h3>
              <div className="mt-2 space-y-1">
                {customs.map((item) => {
                  const active = item.id === progression.id && !songMode;
                  return (
                    <div key={item.id} className="flex items-start gap-1">
                      <Button
                        variant="ghost"
                        className={cn(
                          "h-auto min-w-0 flex-1 justify-start gap-3 whitespace-normal rounded-2xl px-2 py-2 text-left",
                          active && "bg-[#fffaf3]",
                        )}
                        onClick={() => selectProgression(item.id)}
                      >
                        <span className="w-5 shrink-0 font-display text-lg text-[#8a7b6b]">+</span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-sm font-medium text-[#1c1712]">
                            {item.name || copy.defaultMine(1)}
                          </span>
                          <span className="mt-0.5 block font-display text-[11px] tracking-wide text-[#8a7b6b]">
                            {item.steps.map((step) => step.roman).join("  ")}
                          </span>
                        </span>
                      </Button>
                      <div className="flex shrink-0 flex-col pt-1">
                        <Button
                          variant="ghost"
                          className="h-7 px-2 text-[11px]"
                          onClick={() => beginDraft(item)}
                        >
                          {copy.editProgression}
                        </Button>
                        <Button
                          variant="ghost"
                          className="h-7 px-2 text-[11px]"
                          onClick={() => forgetCustom(item.id)}
                        >
                          {copy.remove}
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
              {draft ? (
                <div className="mt-2 rounded-2xl border border-[#e4d7c6] bg-[#fffaf3] p-2">
                  <input
                    aria-label={copy.nameLabel}
                    value={draft.name}
                    placeholder={copy.defaultMine(customs.length + (draft.id ? 0 : 1))}
                    maxLength={24}
                    onChange={(event) => setDraft({ ...draft, name: event.target.value })}
                    className="w-full rounded-xl border border-[#e4d7c6] bg-white px-2 py-1.5 text-sm text-[#1c1712] outline-none"
                  />
                  <p className="mt-2 text-[11px] leading-4 text-[#8a7b6b]">{copy.customHint}</p>
                  <div className="mt-2 flex flex-wrap gap-1">
                    {([1, 2, 3, 4, 5, 6, 7] as Degree[]).map((degree) => {
                      const note = key.spelling[degree - 1];
                      const symbol = pretty(chordSymbol(note, naturalQuality(degree)));
                      return (
                        <button
                          key={degree}
                          type="button"
                          className="rounded-lg border border-[#e4d7c6] px-1.5 py-1 text-left hover:bg-[#fff8ec] disabled:opacity-40"
                          disabled={draft.degrees.length >= 8}
                          onClick={() => setDraft({ ...draft, degrees: [...draft.degrees, degree] })}
                        >
                          <span className="block font-display text-xs leading-none text-[#1c1712]">
                            {DEGREE_ROMAN[degree]}
                          </span>
                          <span className="mt-0.5 block text-[10px] leading-none text-[#8a7b6b]">{symbol}</span>
                        </button>
                      );
                    })}
                  </div>
                  <div className="mt-2 flex flex-wrap gap-1">
                    {draft.degrees.map((degree, index) => (
                      <button
                        key={`${degree}-${index}`}
                        type="button"
                        className="rounded-md bg-[#fff8ec] px-1.5 py-0.5 font-display text-[11px] text-[#1c1712] ring-1 ring-[#e0a03a]"
                        onClick={() =>
                          setDraft({
                            ...draft,
                            degrees: draft.degrees.filter((_, slot) => slot !== index),
                          })
                        }
                      >
                        {DEGREE_ROMAN[degree]}
                      </button>
                    ))}
                  </div>
                  <div className="mt-2 flex gap-1">
                    <Button
                      className="h-8 flex-1 px-2 text-xs"
                      disabled={draft.degrees.length < 2}
                      onClick={saveDraft}
                    >
                      {copy.saveProgression}
                    </Button>
                    <Button variant="ghost" className="h-8 px-2 text-xs" onClick={() => setDraft(null)}>
                      {copy.cancel}
                    </Button>
                  </div>
                </div>
              ) : (
                <Button
                  variant="outline"
                  className="mt-2 h-9 w-full rounded-2xl"
                  onClick={() => beginDraft()}
                >
                  {copy.addProgression}
                </Button>
              )}
            </div>
          </section>
        </aside>

        <main className="order-1 min-w-0 space-y-4 lg:order-2">
          <section>
            <div className="flex items-end justify-between gap-3">
              <h2 className="text-xs tracking-[0.18em] text-[#8a7b6b]">{copy.key}</h2>
              <p className="text-xs text-[#8a7b6b]">{copy.guitarHint}</p>
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {KEYS.map((item) => {
                const active = item.id === keyId;
                return (
                  <Button
                    key={item.id}
                    variant={active ? "default" : "outline"}
                    className="h-10 rounded-full px-3"
                    onClick={() => {
                      setSpotlight(null);
                      updateSettings({ keyId: item.id });
                    }}
                    aria-pressed={active}
                  >
                    <span className="font-display text-base">{pretty(item.id)}</span>
                  </Button>
                );
              })}
            </div>
          </section>

          <section className="min-w-0 overflow-hidden rounded-[28px] border border-[#e4d7c6] bg-[#fffaf3] px-4 py-6 text-center shadow-[0_24px_50px_-36px_rgba(42,33,28,0.55)] sm:px-8">
            <p className="text-xs tracking-[0.22em] text-[#8a7b6b]">
              {songMode
                ? copy.song
                : progression.shelf === "alt" || progression.shelf === "custom"
                  ? `${progressionText.name} · ${progressionText.mood}`
                  : `${progression.index}. ${progressionText.name} · ${progressionText.mood}`}
            </p>
            <p className="mt-4 text-sm tracking-[0.22em] text-[#6d6256]">
              {spotlight && !player.playing
                ? copy.preview
                : `${shown.roman}${shown.common ? ` · ${copy.commonPop}` : ""} · ${textFeel(lang, shown.degree, shown.feel)}`}
            </p>
            <p
              aria-live="polite"
              className={cn(
                "mt-2 font-display leading-none tracking-tight text-[#1c1712]",
                shown.symbol.length > 4
                  ? "text-[clamp(3.4rem,10vw,6.2rem)]"
                  : "text-[clamp(4.4rem,12vw,7.2rem)]",
              )}
            >
              {pretty(shown.symbol)}
            </p>
            <p className="mt-3 text-sm text-[#5c5148]">
              {copy.major(pretty(keyId))}
              {player.playing ? ` · ${copy.pass(player.cursor.pass)}` : ` · ${copy.ready}`}
              {" · "}
              {copy.next}{" "}
              <span className="font-display text-xl text-[#1c1712]">{pretty(upcoming.symbol)}</span>
            </p>
            <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-[#6d6256]">
              {songMode ? copy.songEmpty : progressionText.blurb}
            </p>
          </section>

          <section className="grid min-w-0 items-center gap-4 rounded-[24px] border border-[#e4d7c6] bg-[#fffaf3]/80 p-4 sm:grid-cols-[minmax(0,1fr)_160px]">
            <div>
              <p className="mb-2 text-xs tracking-[0.16em] text-[#8a7b6b]">{copy.piano}</p>
              <Piano midis={shown.midis} />
            </div>
            <div>
              <p className="mb-2 text-xs tracking-[0.16em] text-[#8a7b6b]">{copy.guitar}</p>
              <GuitarDiagram shape={shown.shape} lang={lang} />
            </div>
          </section>

          <section>
            <div className="flex items-baseline justify-between gap-3">
              <h2 className="text-xs tracking-[0.18em] text-[#8a7b6b]">
                {songMode ? copy.song : copy.loop}
              </h2>
              {!songMode && dirty ? (
                <Button variant="ghost" className="h-8 px-2 text-xs" onClick={() => setEdited(null)}>
                  {copy.resetLoop}
                </Button>
              ) : (
                <p className="text-xs text-[#8a7b6b]">{songMode ? copy.playSong : copy.recolor}</p>
              )}
            </div>
            {!songMode && alternativesFor(progression.id).length > 0 ? (
              <div className="mt-2 flex flex-wrap items-center gap-1.5">
                <span className="text-xs text-[#8a7b6b]">{copy.alternatives}</span>
                {alternativesFor(progression.id).map((item) => {
                  const text = textProgression(lang, item);
                  return (
                    <Button
                      key={item.id}
                      variant="outline"
                      className="h-8 rounded-full px-2.5 text-xs"
                      onClick={() => selectProgression(item.id)}
                    >
                      {text.name}
                      <span className="font-display text-[11px] tracking-wide text-[#8a7b6b]">
                        {item.steps.map((step) => step.roman).join(" ")}
                      </span>
                    </Button>
                  );
                })}
              </div>
            ) : null}
            {songMode ? (
              <div className="mt-2 space-y-3">
                {songGroups.map((group) => (
                  <div key={group.part.id}>
                    <p className="mb-1 text-xs text-[#8a7b6b]">{copy.part[group.part.label]}</p>
                    <div className="flex flex-wrap gap-2">
                      {group.chords.map((chord, index) =>
                        chordFace(chord, group.start + index, false, false, null),
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="relative mt-2 flex flex-wrap gap-2">
                {loopChords.map((chord, index) => {
                  const step = arrangement[index];
                  const voiced = step
                    ? choiceFor(
                        { degree: step.degree, roman: step.roman, quality: step.locked },
                        preset,
                      )
                    : null;
                  const editedMark = Boolean(
                    step &&
                      voiced &&
                      (step.quality !== voiced.quality || step.bass !== voiced.bass),
                  );
                  const colors = step
                    ? cycleOptions(step.degree).map((choice) => ({
                        symbol: pretty(
                          realizeStep(keyId, { degree: step.degree, roman: step.roman }, choice).symbol,
                        ),
                        choice,
                        active: step.quality === choice.quality && step.bass === choice.bass,
                        isDefault: Boolean(
                          voiced && choice.quality === voiced.quality && choice.bass === voiced.bass,
                        ),
                      }))
                    : null;
                  return chordFace(chord, index, editedMark, true, colors);
                })}
              </div>
            )}
          </section>

          <section className="space-y-2">
            {recipes.map((item) => {
              const active = item.id === preset && !dirty;
              return (
                <Button
                  key={item.id}
                  variant="outline"
                  className={cn(
                    "h-auto w-full items-start justify-between gap-3 whitespace-normal rounded-2xl px-3 py-3 text-left",
                    active && "border-[#2f6a4a] bg-[#f3f8f4]",
                  )}
                  onClick={() => onPreset(item.id)}
                >
                  <span>
                    <span className="block text-sm font-medium text-[#1c1712]">{item.name}</span>
                    <span className="mt-0.5 block text-xs text-[#6d6256]">{item.hint}</span>
                  </span>
                  <span className="max-w-[58%] text-right font-display text-sm leading-6 text-[#1c1712]">
                    {item.symbols.join("  ")}
                  </span>
                </Button>
              );
            })}
            {recipesMatch ? (
              <p className="px-1 text-xs leading-5 text-[#8a7b6b]">{copy.sameColors}</p>
            ) : null}
          </section>

          <div className="flex min-w-0 flex-wrap items-center gap-2 lg:hidden">
            <Button
              variant={instrument === "keys" ? "default" : "outline"}
              className="h-8 px-3"
              onClick={() => updateSettings({ instrument: "keys" })}
            >
              {copy.keys}
            </Button>
            <Button
              variant={instrument === "guitar" ? "default" : "outline"}
              className="h-8 px-3"
              onClick={() => updateSettings({ instrument: "guitar" })}
            >
              {copy.acoustic}
            </Button>
            <Button
              variant={metronome ? "default" : "outline"}
              className="h-8 px-3"
              onClick={() => updateSettings({ metronome: !metronome })}
              aria-pressed={metronome}
            >
              {copy.metronome}
            </Button>
            {[
              { limit: 0 as const, label: copy.forever },
              { limit: 4 as const, label: copy.times(4) },
              { limit: 8 as const, label: copy.times(8) },
            ].map((item) => (
              <Button
                key={item.limit}
                variant={loopLimit === item.limit ? "secondary" : "ghost"}
                className="h-8 px-2.5"
                onClick={() => {
                  updateSettings({ loopLimit: item.limit });
                  player.clearDone();
                }}
              >
                {item.label}
              </Button>
            ))}
            <div className="flex w-full min-w-0 items-center gap-2">
              <span className="text-xs text-[#8a7b6b]">{copy.volume}</span>
              <Slider
                aria-label={copy.volume}
                className="max-w-40"
                min={0}
                max={1}
                step={0.01}
                value={[volume]}
                onValueChange={(value) => {
                  const next = Array.isArray(value) ? value[0] : value;
                  updateSettings({ volume: next });
                }}
              />
            </div>
          </div>

          <div
            className={cn(
              "fixed inset-x-0 bottom-0 z-30 border-t border-[#e4d7c6] bg-[#f6f1e7]/95 px-3 py-3 backdrop-blur lg:static lg:border-0 lg:bg-transparent lg:px-0 lg:py-0",
              stand && "hidden",
            )}
          >
            <div className="mx-auto flex max-w-[1180px] flex-wrap items-center gap-3 rounded-[22px] border border-[#e4d7c6] bg-[#fffaf3] px-3 py-3 lg:max-w-none">
              <Button
                className="size-14 rounded-full text-base"
                onClick={player.toggle}
                aria-label={player.playing ? copy.stopAria : copy.playAria}
              >
                {player.playing ? copy.stop : copy.play}
              </Button>
              <div className="flex gap-1.5" aria-hidden>
                {[0, 1, 2, 3].map((dot) => (
                  <span
                    key={dot}
                    className={cn(
                      "h-2.5 w-2.5 rounded-full",
                      player.playing && player.cursor.beat === dot ? "bg-[#e0a03a]" : "bg-[#e4d7c6]",
                    )}
                  />
                ))}
              </div>
              <div className="min-w-[9.5rem] flex-1">
                <div className="mb-1 flex items-center justify-between text-xs text-[#6d6256]">
                  <span>{copy.tempo}</span>
                  <span className="font-mono tabular-nums">{bpm} BPM</span>
                </div>
                <Slider
                  aria-label={copy.tempo}
                  min={52}
                  max={132}
                  step={1}
                  value={[bpm]}
                  onValueChange={(value) => {
                    const next = Array.isArray(value) ? value[0] : value;
                    updateSettings({ bpm: Math.min(132, Math.max(52, Math.round(next))) });
                  }}
                />
              </div>
              <div className="hidden items-center gap-1 lg:flex">
                <Button
                  variant={instrument === "keys" ? "default" : "outline"}
                  className="h-9 px-3"
                  onClick={() => updateSettings({ instrument: "keys" })}
                >
                  {copy.keys}
                </Button>
                <Button
                  variant={instrument === "guitar" ? "default" : "outline"}
                  className="h-9 px-3"
                  onClick={() => updateSettings({ instrument: "guitar" })}
                >
                  {copy.acoustic}
                </Button>
              </div>
              <Button
                variant={metronome ? "default" : "outline"}
                className="hidden h-9 px-3 lg:inline-flex"
                onClick={() => updateSettings({ metronome: !metronome })}
                aria-pressed={metronome}
              >
                {copy.metronome}
              </Button>
              <div className="hidden gap-1 lg:flex">
                {[
                  { limit: 0 as const, label: copy.forever },
                  { limit: 4 as const, label: copy.times(4) },
                  { limit: 8 as const, label: copy.times(8) },
                ].map((item) => (
                  <Button
                    key={item.limit}
                    variant={loopLimit === item.limit ? "secondary" : "ghost"}
                    className="h-9 px-2.5"
                    onClick={() => {
                      updateSettings({ loopLimit: item.limit });
                      player.clearDone();
                    }}
                  >
                    {item.label}
                  </Button>
                ))}
              </div>
              <div className="flex w-full flex-wrap gap-1">
                {PATTERNS.map((id) => (
                  <Button
                    key={id}
                    variant={pattern === id ? "secondary" : "ghost"}
                    className="h-8 px-2.5"
                    aria-pressed={pattern === id}
                    onClick={() => updateSettings({ pattern: id })}
                  >
                    {copy.pattern[id]}
                  </Button>
                ))}
              </div>
              <p className="w-full text-xs text-[#8a7b6b]">{copy.patternHint[pattern]}</p>
            </div>
            {notice ? (
              <p className="mx-auto mt-2 max-w-[1180px] text-sm text-[#5c5148]">{notice}</p>
            ) : (
              <p className="mx-auto mt-2 hidden max-w-[1180px] text-xs text-[#8a7b6b] lg:block">
                {copy.spaceHint}
              </p>
            )}
          </div>

          <div className="hidden items-center gap-3 lg:flex">
            <span className="text-xs text-[#8a7b6b]">{copy.volume}</span>
            <Slider
              aria-label={copy.volume}
              className="max-w-40"
              min={0}
              max={1}
              step={0.01}
              value={[volume]}
              onValueChange={(value) => {
                const next = Array.isArray(value) ? value[0] : value;
                updateSettings({ volume: next });
              }}
            />
          </div>
        </main>

        <aside className="order-3 min-w-0 space-y-5 lg:sticky lg:top-4">
          <section>
            <h2 className="text-xs tracking-[0.18em] text-[#8a7b6b]">{copy.degrees(pretty(keyId))}</h2>
            <p className="mt-1 text-xs leading-5 text-[#6d6256]">{copy.degreesHint}</p>
            <div className="mt-2 space-y-1">
              {key.spelling.map((note, index) => {
                const degree = (index + 1) as Degree;
                const quality = naturalQuality(degree);
                const symbol = chordSymbol(note, quality);
                const common = COMMON_DEGREES.has(degree);
                return (
                  <Button
                    key={note}
                    variant="ghost"
                    className={cn(
                      "h-auto w-full justify-start gap-3 whitespace-normal rounded-xl px-2 py-1.5 text-left",
                      common && "bg-[#e7f2ea]",
                    )}
                    onClick={() =>
                      player.preview(realizeStep(keyId, { degree, roman: "" }, { quality, bass: 1 }))
                    }
                  >
                    <span className="w-10 font-display text-base text-[#1c1712]">
                      {["I", "ii", "iii", "IV", "V", "vi", "vii°"][index]}
                    </span>
                    <span className="w-14 font-display text-base">{pretty(symbol)}</span>
                    <span className="text-xs text-[#5c5148]">{textFeel(lang, degree, FEEL[degree])}</span>
                  </Button>
                );
              })}
            </div>
          </section>

          <section>
            <h2 className="text-xs tracking-[0.18em] text-[#8a7b6b]">{copy.colors}</h2>
            <p className="mt-1 text-xs leading-5 text-[#6d6256]">{copy.colorsHint}</p>
            <div className="mt-2 space-y-2">
              {COLOR_SWAPS.map((row) => {
                const root = key.spelling[row.degree - 1];
                const baseSymbol = pretty(chordSymbol(root, naturalQuality(row.degree)));
                return (
                  <div key={row.degree} className="flex flex-wrap items-center gap-1.5">
                    <span className="w-10 font-display text-sm">{baseSymbol}</span>
                    {row.qualities.map((quality) => {
                      const symbol = chordSymbol(root, quality);
                      const active =
                        !player.playing &&
                        spotlight?.degree === row.degree &&
                        spotlight.quality === quality &&
                        spotlight.bass === 1;
                      return (
                        <Button
                          key={quality}
                          variant={active ? "default" : "outline"}
                          className="h-8 px-2"
                          onClick={() => {
                            const chord = realizeStep(
                              keyId,
                              { degree: row.degree, roman: "" },
                              { quality, bass: 1 },
                            );
                            setSpotlight(chord);
                            player.preview(chord);
                          }}
                        >
                          <span className="font-display">{pretty(symbol)}</span>
                        </Button>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          </section>

          <SongBin
            parts={parts}
            symbols={partSymbols}
            copy={copy}
            songMode={songMode}
            onSave={savePart}
            onPlay={playSong}
            onEdit={() => setSongMode(false)}
            onRemove={removeSongPart}
            onCycle={cycleSongLabel}
            onMove={moveSongPart}
          />
        </aside>
      </div>

      <footer className="mx-auto mt-8 max-w-[1180px] px-4 pb-4 text-sm leading-6 text-[#6d6256] sm:px-6">
        {copy.footer}
      </footer>

      <StandMode
        open={stand}
        chord={shown}
        upcoming={upcoming}
        keyName={pretty(keyId)}
        progression={songMode ? copy.song : progressionText.name}
        pass={player.cursor.pass}
        beat={player.cursor.beat}
        playing={player.playing}
        timer={null}
        onClose={() => setStand(false)}
        onToggle={player.toggle}
        onPrevious={() => shift(-1)}
        onNext={() => shift(1)}
        lang={lang}
      />
    </div>
  );
}
