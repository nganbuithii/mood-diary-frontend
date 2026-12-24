"use client";

import Link from "next/link";
import { Music2 } from "lucide-react";

import { FavoriteHeartButton } from "@/components/favorites/favorite-heart-button";
import { MOOD_META } from "@/components/mood-diary/mood.constants";
import { WaxSeal } from "@/components/mood-diary/wax-seal";
import { RemoteImage } from "@/components/ui/remote-image";
import type { DiaryEntryDto } from "@/features/diary/types/diary-entry.types";
import { formatDate, parseDateKey } from "@/lib/date";

const TILE_CLASS = "flex h-full flex-col gap-4 rounded-[4px] bg-surface p-5 shadow-[0_8px_0_var(--edge)]";

export function MemoryTile({ entry }: { entry: DiaryEntryDto }) {
  const date = formatDate(parseDateKey(entry.date), "shortMonthDay");

  return (
    // The heart sits next to the link rather than inside it: a button can't live inside an <a>.
    <div className="relative">
      <Link
        href={`/diary?date=${entry.date}`}
        aria-label={`Open your diary for ${date}, ${MOOD_META[entry.mood].label}`}
        className={`${TILE_CLASS} outline-offset-4 outline-primary transition-transform hover:-translate-y-1 focus-visible:outline-3 motion-reduce:transition-none`}
      >
        <span className="flex items-center gap-3">
          <WaxSeal mood={entry.mood} className="w-9" />
          <span className="text-sm text-muted-foreground">{date}</span>
        </span>
        {entry.photoUrls[0] && (
          <span className="relative block aspect-[3/2] overflow-hidden rounded-[3px]">
            <RemoteImage src={entry.photoUrls[0]} alt="" fill sizes="(min-width: 1024px) 340px, (min-width: 640px) 45vw, 90vw" className="object-cover" />
          </span>
        )}
        {entry.note ? (
          <span className="line-clamp-6 font-serif text-lg leading-7 whitespace-pre-line text-foreground">{entry.note}</span>
        ) : (
          <span className="font-serif text-lg text-muted-foreground">No words, only the seal.</span>
        )}
        {entry.song && (
          <span className="mt-auto flex min-w-0 items-center gap-1.5 text-sm text-muted-foreground">
            <Music2 aria-hidden className="size-3.5 shrink-0" />
            <span className="truncate">{entry.song.title}</span>
          </span>
        )}
      </Link>
      <FavoriteHeartButton date={entry.date} label={date} isFavorite={entry.isFavorite} className="absolute top-5 right-4 shadow-none" />
    </div>
  );
}

export function MemoryTileSkeleton() {
  return (
    <div aria-hidden className={TILE_CLASS}>
      <div className="size-9 animate-pulse rounded-full bg-muted" />
      <div className="h-4 w-full animate-pulse rounded-sm bg-muted" />
      <div className="h-4 w-2/3 animate-pulse rounded-sm bg-muted" />
    </div>
  );
}
