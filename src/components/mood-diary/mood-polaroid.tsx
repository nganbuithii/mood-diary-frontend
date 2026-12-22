import { Music2 } from "lucide-react";
import { cn } from "cn";

import { MoodAvatar } from "@/components/mood-diary/mood-avatar";
import { MOOD_META } from "@/components/mood-diary/mood.constants";
import type { Mood } from "@/features/diary/types/mood.types";
import { RemoteImage } from "@/components/ui/remote-image";

interface MoodPolaroidProps {
  mood: Mood;
  date: string;
  note?: string;
  photoUrl?: string;
  hasSong?: boolean;
  rotate?: "left" | "none" | "right";
  className?: string;
}

const ROTATE_CLASS: Record<NonNullable<MoodPolaroidProps["rotate"]>, string> = {
  left: "-rotate-1",
  none: "rotate-0",
  right: "rotate-1",
};

const TAPE_CLASS: Record<NonNullable<MoodPolaroidProps["rotate"]>, string> = {
  left: "-rotate-6 bg-accent-blue/60",
  none: "rotate-2 bg-secondary/50",
  right: "rotate-6 bg-accent-green/60",
};

export function MoodPolaroid({
  mood,
  date,
  note,
  photoUrl,
  hasSong = false,
  rotate = "none",
  className,
}: MoodPolaroidProps) {
  const meta = MOOD_META[mood];

  return (
    <div
      className={cn(
        "relative flex w-full flex-col gap-2 rounded-md border border-border bg-surface p-2.5 pb-3 shadow-sm transition-transform hover:-translate-y-1 hover:shadow-md",
        ROTATE_CLASS[rotate],
        className,
      )}
    >
      <span
        aria-hidden
        className={cn(
          "absolute -top-1.5 left-1/2 h-3 w-8 -translate-x-1/2 rounded-[2px] opacity-90",
          TAPE_CLASS[rotate],
        )}
      />
      <div
        className={cn(
          "relative flex h-24 items-center justify-center overflow-hidden rounded-sm sm:h-28",
          !photoUrl && meta.bgClassMuted,
        )}
      >
        {photoUrl ? (
          <>
            <RemoteImage src={photoUrl} alt="" fill sizes="(min-width: 640px) 220px, 45vw" className="object-cover" />
            <MoodAvatar mood={mood} className="absolute right-1.5 bottom-1.5 size-7 p-0.5 shadow-sm" />
          </>
        ) : (
          <MoodAvatar mood={mood} className="size-16 p-1 shadow-sm sm:size-20" />
        )}
        {hasSong && (
          <span
            aria-label="Has a song"
            className="absolute top-1.5 left-1.5 flex size-5 items-center justify-center rounded-full bg-surface/85 text-foreground shadow-sm"
          >
            <Music2 aria-hidden className="size-3" />
          </span>
        )}
      </div>
      <div className="flex flex-col gap-0.5 px-1 text-left">
        <span className="font-hand text-base leading-tight text-foreground">
          {meta.label}
        </span>
        <span className="text-xs text-muted-foreground">{date}</span>
        {note && (
          <p className="line-clamp-2 text-xs text-muted-foreground">{note}</p>
        )}
      </div>
    </div>
  );
}
