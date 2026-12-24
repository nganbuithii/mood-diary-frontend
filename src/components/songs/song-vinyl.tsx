"use client";

import { cn } from "cn";

import { SongArtwork } from "@/components/songs/song-artwork";
import { PlayPauseIcon, previewLabel } from "@/components/songs/song-preview-button";
import { useSongPreview } from "@/features/songs/hooks/use-song-preview";
import type { Song } from "@/features/songs/types/song.types";

const VINYL_CLASS =
  "relative flex size-14 shrink-0 items-center justify-center rounded-full bg-foreground shadow-md dark:bg-background dark:ring-1 dark:ring-border";

/** The song as a small record. It plays when there is a preview to play. */
export function SongVinyl({ song }: { song: Song }) {
  if (song.previewUrl) return <VinylPreviewButton song={song} />;
  return (
    <span aria-hidden className={VINYL_CLASS}>
      <VinylLabel song={song} />
    </span>
  );
}

function VinylPreviewButton({ song }: { song: Song }) {
  const { isPlaying, toggle } = useSongPreview(song.previewUrl);

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={isPlaying}
      aria-label={previewLabel(song, isPlaying)}
      className="group relative shrink-0 rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
    >
      <span
        className={cn(
          VINYL_CLASS,
          "transition-transform group-hover:scale-105",
          isPlaying && "motion-safe:animate-[spin_4s_linear_infinite]",
        )}
      >
        <VinylLabel song={song} />
      </span>
      <span className="absolute -right-0.5 -bottom-0.5 flex size-5 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-sm ring-2 ring-surface">
        <PlayPauseIcon isPlaying={isPlaying} className="size-2.5" />
      </span>
    </button>
  );
}

function VinylLabel({ song }: { song: Song }) {
  return (
    <>
      <span className="absolute inset-1 rounded-full border border-surface/15" />
      <SongArtwork url={song.artworkUrl} className="relative size-7 rounded-full shadow-none" />
    </>
  );
}
