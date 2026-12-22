"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { Music2, PenLine, Stamp } from "lucide-react";
import { toast } from "sonner";
import { cn } from "cn";

import { Button } from "@/components/ui/button";
import { ErrorState } from "@/components/ui/empty-state";
import { RemoteImage } from "@/components/ui/remote-image";
import { Spinner } from "@/components/ui/spinner";
import { MoodStamp } from "@/components/notebook/mood-stamp";
import { Paper, RULED_LINES } from "@/components/notebook/paper";
import { DiaryEntryFields, useDiaryEntryForm } from "@/components/mood-diary/diary-entry-fields";
import { SongArtwork } from "@/components/songs/song-artwork";
import type { DiaryEntryDto } from "@/features/diary/types/diary-entry.types";
import type { Mood } from "@/features/diary/types/mood.types";
import { useAchievements } from "@/features/achievements/hooks/use-achievements";
import { useDiaryEntries } from "@/features/diary/hooks/use-diary-entries";
import { useUpsertDiaryEntry } from "@/features/diary/hooks/use-upsert-diary-entry";
import { getErrorMessage } from "@/lib/api/http-error";
import { formatDate, formatDateKey, formatMonthKey, parseDateKey } from "@/lib/date";
import { useToday } from "@/lib/hooks/use-today";

const PHOTO_TILTS = ["-rotate-2", "rotate-1", "-rotate-1"];

export function TodayPage({ initialMood }: { initialMood?: Mood }) {
  const today = useToday();
  const todayKey = formatDateKey(today);
  const { data: entries, isPending, isError, refetch } = useDiaryEntries(formatMonthKey(today));
  const { data: achievements } = useAchievements();
  const todayEntry = entries?.find((entry) => entry.date === todayKey);
  const [isEditing, setIsEditing] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  // Achievements refetch after a save, so the number shown at closing time is kept until then.
  const [closedPage, setClosedPage] = useState<{ date: string; number: number | null } | null>(null);
  const isViewing = todayEntry !== undefined && !isEditing;
  const pageNumber =
    closedPage?.date === todayKey
      ? closedPage.number
      : achievements && entries
        ? achievements.stats.totalPages + (todayEntry ? 0 : 1)
        : null;

  const handleClosed = () => {
    setClosedPage({ date: todayKey, number: pageNumber });
    setIsEditing(false);
    setIsClosing(true);
  };

  const handleReopen = () => {
    setIsClosing(false);
    setIsEditing(true);
  };

  return (
    <Paper stacked margin className="px-5 py-7 sm:py-9 sm:pr-10 sm:pl-16">
      <header className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <h2 className="font-hand text-4xl leading-tight text-foreground">Dear diary,</h2>
        <p className="text-sm text-muted-foreground tabular-nums">
          {formatDate(today, "weekdayMonthDay")}
          {pageNumber !== null && <> · Page {pageNumber}</>}
        </p>
      </header>

      <div className="mt-6">
        {isPending ? (
          <Spinner className="mx-auto my-16" />
        ) : isError && !entries ? (
          <ErrorState
            message="Couldn't load today's page. Please try again."
            onRetry={() => refetch()}
            className="py-10"
          />
        ) : isViewing ? (
          <WrittenPage entry={todayEntry} pageNumber={pageNumber} isClosing={isClosing} onReopen={handleReopen} />
        ) : (
          <WritingPage
            date={todayKey}
            existingEntry={todayEntry}
            initialMood={initialMood}
            onSaved={handleClosed}
            onCancel={todayEntry ? () => setIsEditing(false) : undefined}
          />
        )}
      </div>
      <p role="status" className="sr-only">
        {isClosing ? "Today's page is closed." : ""}
      </p>
    </Paper>
  );
}

interface WrittenPageProps {
  entry: DiaryEntryDto;
  pageNumber: number | null;
  isClosing: boolean;
  onReopen: () => void;
}

function WrittenPage({ entry, pageNumber, isClosing, onReopen }: WrittenPageProps) {
  return (
    <div className="flex flex-col gap-7">
      <div className={cn("flow-root", isClosing && "motion-safe:animate-page-dry")}>
        <MoodStamp
          mood={entry.mood}
          date={parseDateKey(entry.date)}
          pageNumber={pageNumber}
          pressing={isClosing}
          className="float-right ml-4 size-24 [shape-outside:circle()] sm:size-32"
        />
        {entry.note ? (
          <p className={cn("min-h-32 text-base leading-8 whitespace-pre-line text-foreground", RULED_LINES)}>
            {entry.note}
          </p>
        ) : (
          <p className={cn("min-h-32 text-base leading-8 text-muted-foreground italic", RULED_LINES)}>
            No words today, just a feeling.
          </p>
        )}
      </div>

      {(entry.photoUrls.length > 0 || entry.song) && (
        <div className="flex flex-wrap items-end gap-5">
          {entry.photoUrls.map((url, index) => (
            <figure
              key={url}
              className={cn(
                "relative m-0 w-24 bg-surface p-1.5 pb-5 shadow-sm ring-1 ring-border/60 sm:w-28",
                PHOTO_TILTS[index % PHOTO_TILTS.length],
              )}
            >
              <span
                aria-hidden
                className="absolute -top-1.5 left-1/2 z-10 h-3 w-10 -translate-x-1/2 rounded-[2px] bg-secondary/50"
              />
              <span className="relative block aspect-square overflow-hidden">
                <RemoteImage src={url} alt="" fill sizes="112px" className="object-cover" />
              </span>
            </figure>
          ))}

          {entry.song && (
            <div className="flex max-w-full min-w-0 items-center gap-3 rounded-md border border-border bg-muted/40 py-2 pr-4 pl-2">
              <SongArtwork url={entry.song.artworkUrl} className="size-11 rounded" />
              <span className="flex min-w-0 flex-col">
                <span className="flex items-center gap-1 text-xs text-muted-foreground">
                  <Music2 aria-hidden className="size-3" /> Song of the day
                </span>
                <span className="truncate text-sm font-semibold text-foreground">{entry.song.title}</span>
                <span className="truncate text-xs text-muted-foreground">{entry.song.artist}</span>
              </span>
            </div>
          )}
        </div>
      )}

      <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-border/50 pt-5">
        <p className={cn("text-sm text-muted-foreground", isClosing && "motion-safe:animate-settle-in")}>
          Page closed at {formatDate(new Date(entry.updatedAt), "time")} ♡
        </p>
        <div className="flex gap-2">
          <Button type="button" variant="ghost" className="rounded-full" onClick={onReopen}>
            <PenLine data-icon="inline-start" />
            Reopen
          </Button>
          <Button
            variant="outline"
            className="rounded-full"
            render={<Link href={`/diary?date=${entry.date}`}>Open the diary</Link>}
          />
        </div>
      </footer>
    </div>
  );
}

interface WritingPageProps {
  date: string;
  existingEntry?: DiaryEntryDto;
  initialMood?: Mood;
  onSaved: () => void;
  onCancel?: () => void;
}

function WritingPage({ date, existingEntry, initialMood, onSaved, onCancel }: WritingPageProps) {
  const form = useDiaryEntryForm(existingEntry, initialMood);
  const upsertEntryMutation = useUpsertDiaryEntry();
  const isSaving = upsertEntryMutation.isPending;

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!form.values || isSaving) return;

    upsertEntryMutation.mutate(
      { date, ...form.values },
      {
        onSuccess: onSaved,
        onError: (error) => {
          toast.error(getErrorMessage(error, "Couldn't save your day. Please try again."));
        },
      },
    );
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-7">
      <DiaryEntryFields
        form={form}
        disabled={isSaving}
        variant="paper"
        moodLabel="Today I'm feeling…"
        noteId="note"
        noteLabel="What's on your mind today?"
        notePlaceholder="Tell me about your day…"
        collapsibleExtras
      />

      <footer className="flex flex-wrap items-center justify-end gap-2 border-t border-border/50 pt-5">
        <p className="mr-auto text-xs text-muted-foreground">You can reopen it any time.</p>
        {onCancel && (
          <Button type="button" variant="ghost" className="rounded-full" disabled={isSaving} onClick={onCancel}>
            Cancel
          </Button>
        )}
        <Button type="submit" size="lg" className="rounded-full px-7" disabled={!form.values || isSaving}>
          {isSaving ? (
            <Spinner size="sm" className="border-primary-foreground border-t-transparent" />
          ) : (
            <>
              <Stamp data-icon="inline-start" />
              {existingEntry ? "Close it again" : "Close today's page"}
            </>
          )}
        </Button>
      </footer>
    </form>
  );
}
