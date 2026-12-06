"use client";

import { Button } from "@/components/ui/button";
import type { Copy } from "@/lib/i18n";
import type { SongPart } from "@/lib/song";

export function SongBin({
  parts,
  symbols,
  copy,
  songMode,
  onSave,
  onPlay,
  onEdit,
  onRemove,
  onCycle,
  onMove,
}: {
  parts: SongPart[];
  symbols: string[][];
  copy: Copy;
  songMode: boolean;
  onSave: () => void;
  onPlay: () => void;
  onEdit: () => void;
  onRemove: (id: string) => void;
  onCycle: (id: string) => void;
  onMove: (id: string, direction: number) => void;
}) {
  return (
    <section className="rounded-[24px] border border-[#e4d7c6] bg-[#fffaf3] p-4">
      <h2 className="font-serif text-lg text-[#1c1712]">{copy.song}</h2>
      <p className="mt-2 text-sm leading-6 text-[#5c5148]">{copy.songEmpty}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button className="h-10 px-3" onClick={onSave}>
          {copy.savePart}
        </Button>
        <Button
          className="h-10 px-3"
          variant="outline"
          disabled={parts.length === 0}
          onClick={songMode ? onEdit : onPlay}
        >
          {songMode ? copy.backToLoop : copy.playSong}
        </Button>
      </div>
      {parts.length > 0 ? (
        <ol className="mt-3 space-y-2">
          {parts.map((part, index) => (
            <li key={part.id} className="rounded-2xl border border-[#e4d7c6] px-3 py-2">
              <div className="flex items-center justify-between gap-2">
                <Button variant="ghost" className="h-8 px-2" onClick={() => onCycle(part.id)}>
                  {index + 1}. {copy.part[part.label]}
                </Button>
                <div className="flex gap-1">
                  <Button
                    variant="ghost"
                    className="h-8 px-2"
                    disabled={index === 0}
                    aria-label={copy.earlier}
                    onClick={() => onMove(part.id, -1)}
                  >
                    ↑
                  </Button>
                  <Button
                    variant="ghost"
                    className="h-8 px-2"
                    disabled={index === parts.length - 1}
                    aria-label={copy.later}
                    onClick={() => onMove(part.id, 1)}
                  >
                    ↓
                  </Button>
                  <Button variant="ghost" className="h-8 px-2" onClick={() => onRemove(part.id)}>
                    {copy.remove}
                  </Button>
                </div>
              </div>
              <p className="px-2 font-display text-sm leading-6 text-[#1c1712]">
                {symbols[index]?.join("  ")}
              </p>
            </li>
          ))}
        </ol>
      ) : null}
    </section>
  );
}
