import { cn } from "cn";

import { SongVinyl } from "@/components/songs/song-vinyl";
import type { Song } from "@/features/songs/types/song.types";

/** The song that was tucked into the envelope, to play while reading. */
export function LetterSong({ song, className }: { song: Song; className?: string }) {
  return (
    <div
      className={cn(
        "letter-paper mx-auto flex w-full max-w-sm items-center gap-4 rounded-[2px] p-4 shadow-[0_1px_2px_var(--shade),0_10px_22px_-8px_var(--shade-strong)]",
        className,
      )}
    >
      <SongVinyl song={song} />
      <div className="flex min-w-0 flex-col text-left">
        <span className="font-hand text-base leading-6 text-muted-foreground">A song came with this letter</span>
        <span className="line-clamp-2 font-hand text-xl leading-8">{song.title}</span>
        <span className="truncate text-xs text-muted-foreground">{song.artist}</span>
      </div>
    </div>
  );
}
