"use client";

import { Button } from "@/components/ui/button";
import { copyOf, textFeel, type Lang } from "@/lib/i18n";
import type { RealizedChord } from "@/lib/theory";
import { pretty } from "@/lib/theory";
import { cn } from "@/lib/utils";

export function StandMode({
  open,
  chord,
  upcoming,
  keyName,
  progression,
  pass,
  beat,
  playing,
  timer,
  onClose,
  onToggle,
  onPrevious,
  onNext,
  lang,
}: {
  open: boolean;
  chord: RealizedChord;
  upcoming: RealizedChord;
  keyName: string;
  progression: string;
  pass: number;
  beat: number;
  playing: boolean;
  timer: string | null;
  onClose: () => void;
  onToggle: () => void;
  onPrevious: () => void;
  onNext: () => void;
  lang: Lang;
}) {
  if (!open) return null;
  const copy = copyOf(lang);
  const long = chord.symbol.length > 4;

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-[#f6f1e7] text-[#1c1712]">
      <div className="flex items-center justify-between gap-3 px-4 py-3 sm:px-8">
        <Button variant="outline" className="h-10 px-4" onClick={onClose}>
          {copy.leave}
        </Button>
        <p className="truncate text-sm text-[#6d6256]">
          {copy.major(keyName)} · {progression}
          {timer ? ` · ${timer}` : ""}
        </p>
        <p className="hidden font-mono text-sm text-[#6d6256] sm:block">
          {playing ? copy.pass(pass) : copy.preparing}
        </p>
      </div>

      <div className="flex flex-1 flex-col items-center justify-center px-4 text-center">
        <p className="text-sm tracking-[0.28em] text-[#6d6256]">
          {chord.roman} · {textFeel(lang, chord.degree, chord.feel)}
        </p>
        <p
          className={cn(
            "mt-3 font-display leading-none tracking-tight",
            long ? "text-[clamp(4.5rem,16vw,9rem)]" : "text-[clamp(6rem,22vw,13rem)]",
          )}
        >
          {pretty(chord.symbol)}
        </p>
        <div className="mt-8 flex gap-3" aria-hidden>
          {[0, 1, 2, 3].map((dot) => (
            <span
              key={dot}
              className={cn(
                "h-3.5 w-3.5 rounded-full",
                playing && beat === dot ? "bg-[#e0a03a]" : "bg-[#e4d7c6]",
              )}
            />
          ))}
        </div>
        <p className="mt-6 text-lg text-[#5c5148]">
          {copy.next}{" "}
          <span className="font-display text-3xl text-[#1c1712]">{pretty(upcoming.symbol)}</span>
        </p>
      </div>

      <div className="flex items-center justify-center gap-3 px-4 py-6">
        <Button variant="outline" className="h-12 px-4" onClick={onPrevious}>
          {copy.prev}
        </Button>
        <Button className="h-12 px-8 text-base" onClick={onToggle}>
          {playing ? copy.stop : copy.playStand}
        </Button>
        <Button variant="outline" className="h-12 px-4" onClick={onNext}>
          {copy.nextSet}
        </Button>
      </div>
    </div>
  );
}
