"use client";

import { Search, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { SongVinyl } from "@/components/songs/song-vinyl";
import type { Song } from "@/features/songs/types/song.types";

interface SelectedSongCardProps {
  song: Song;
  label: string;
  disabled: boolean;
  onChangeSong: () => void;
  onRemove: () => void;
}

export function SelectedSongCard({ song, label, disabled, onChangeSong, onRemove }: SelectedSongCardProps) {
  return (
    <div className="relative flex items-center gap-3 rounded-2xl border border-border bg-surface p-3 shadow-sm">
      <SongVinyl song={song} />

      <div className="flex min-w-0 flex-1 flex-col">
        <span className="text-[0.7rem] font-semibold tracking-wide text-muted-foreground uppercase">
          {label}
        </span>
        <span className="truncate text-sm font-medium text-foreground">{song.title}</span>
        <span className="truncate text-xs text-muted-foreground">{song.artist}</span>
      </div>

      <div className="flex shrink-0 gap-0.5">
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          onClick={onChangeSong}
          disabled={disabled}
          aria-label="Change song"
          title="Change song"
        >
          <Search />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          onClick={onRemove}
          disabled={disabled}
          aria-label="Remove song"
        >
          <X />
        </Button>
      </div>
    </div>
  );
}
