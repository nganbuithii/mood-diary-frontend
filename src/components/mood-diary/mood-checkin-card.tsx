"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { ErrorState } from "@/components/ui/empty-state";
import { Spinner } from "@/components/ui/spinner";
import { Card } from "@/components/ui/card";
import { MoodAvatar } from "@/components/mood-diary/mood-avatar";
import { SongArtwork } from "@/components/songs/song-artwork";
import { DiaryEntryFields, useDiaryEntryForm } from "@/components/mood-diary/diary-entry-fields";
import { MOOD_META } from "@/components/mood-diary/mood.constants";
import { formatDate, formatDateKey, formatMonthKey } from "@/lib/date";
import type { DiaryEntryDto } from "@/features/diary/types/diary-entry.types";
import { useDiaryEntries } from "@/features/diary/hooks/use-diary-entries";
import { useUpsertDiaryEntry } from "@/features/diary/hooks/use-upsert-diary-entry";
import { getErrorMessage } from "@/lib/api/http-error";
import { useToday } from "@/lib/hooks/use-today";
import { pluralize } from "@/lib/utils";
import { RemoteImage } from "@/components/ui/remote-image";

export function MoodCheckinCard() {
  const today = useToday();
  const todayKey = formatDateKey(today);
  const { data: entries, isPending, isError, refetch } = useDiaryEntries(formatMonthKey(today));
  const todayEntry = entries?.find((entry) => entry.date === todayKey);
  const [isEditing, setIsEditing] = useState(false);
  const isViewing = todayEntry !== undefined && !isEditing;

  const formattedDate = formatDate(today, "longDate");

  return (
    <Card className="w-full gap-0 rounded-2xl px-6 py-8 sm:px-10">
      <div className="flex flex-col items-center gap-6 text-center">
        <div className="flex flex-col items-center gap-1.5">
          <span className="text-sm text-muted-foreground">{formattedDate}</span>
          <h1 className="font-heading text-3xl text-foreground sm:text-4xl">
            {isViewing ? (
              "Today's diary"
            ) : (
              "Dear diary,"
            )}
          </h1>
          {!isViewing && (
            <p className="text-sm text-muted-foreground">
              today I&apos;m feeling...
            </p>
          )}
        </div>

        {isPending ? (
          <Spinner className="my-10" />
        ) : isError && !entries ? (
          <ErrorState
            message="Couldn't load today's diary. Please try again."
            onRetry={() => refetch()}
            className="w-full py-10"
          />
        ) : isViewing ? (
          <TodayEntryView entry={todayEntry} onEdit={() => setIsEditing(true)} />
        ) : (
          <CheckinForm
            date={todayKey}
            existingEntry={todayEntry}
            onSaved={() => setIsEditing(false)}
            onCancel={todayEntry ? () => setIsEditing(false) : undefined}
          />
        )}
      </div>
    </Card>
  );
}

interface TodayEntryViewProps {
  entry: DiaryEntryDto;
  onEdit: () => void;
}

function TodayEntryView({ entry, onEdit }: TodayEntryViewProps) {
  const meta = MOOD_META[entry.mood];
  const photoCount = entry.photoUrls.length;

  return (
    <div className="flex w-full flex-col items-center gap-5">
      <div className="flex flex-col items-center gap-2">
        <MoodAvatar mood={meta.value} className="size-24 p-1.5 shadow-sm sm:size-28" />
        <span className="font-heading text-2xl text-foreground">{meta.label}</span>
      </div>

      <div className="w-full rounded-xl bg-muted/40 px-5 py-5 text-left">
        {entry.note ? (
          <p className="text-sm leading-relaxed whitespace-pre-line text-foreground/90 sm:text-base">
            {entry.note}
          </p>
        ) : (
          <p className="text-center text-sm text-muted-foreground italic">
            No words today, just a feeling.
          </p>
        )}
      </div>

      {(photoCount > 0 || entry.song) && (
        <div className="flex max-w-full flex-wrap items-center justify-center gap-2">
          {photoCount > 0 && (
            <span className="flex items-center gap-1.5 rounded-full bg-muted/60 py-1 pr-3 pl-1">
              <span className="flex -space-x-2">
                {entry.photoUrls.map((url) => (
                  <RemoteImage
                    key={url}
                    src={url}
                    alt=""
                    width={24}
                    height={24}
                    className="size-6 rounded-full border-2 border-surface object-cover"
                  />
                ))}
              </span>
              <span className="text-xs text-foreground">
                {pluralize(photoCount, "photo")}
              </span>
            </span>
          )}
          {entry.song && (
            <span className="flex min-w-0 max-w-full items-center gap-2 rounded-full bg-muted/60 py-1 pr-3 pl-1">
              <SongArtwork url={entry.song.artworkUrl} className="size-6 rounded-full shadow-none" iconClassName="size-3" />
              <span className="min-w-0 truncate text-xs">
                <span className="font-medium text-foreground">{entry.song.title}</span>
                <span className="text-muted-foreground"> · {entry.song.artist}</span>
              </span>
            </span>
          )}
        </div>
      )}

      <p className="text-xs text-muted-foreground">
        Your day is safely tucked away ♡
      </p>

      <div className="flex flex-wrap items-center justify-center gap-2">
        <Button type="button" variant="outline" size="lg" className="rounded-full px-6" onClick={onEdit}>
          Edit
        </Button>
        <Button
          size="lg"
          className="rounded-full px-6"
          render={
            <Link href="/diary">
              View diary <span aria-hidden>→</span>
            </Link>
          }
        />
      </div>
    </div>
  );
}

interface CheckinFormProps {
  date: string;
  existingEntry?: DiaryEntryDto;
  onSaved: () => void;
  onCancel?: () => void;
}

function CheckinForm({ date, existingEntry, onSaved, onCancel }: CheckinFormProps) {
  const form = useDiaryEntryForm(existingEntry);
  const upsertEntryMutation = useUpsertDiaryEntry();
  const isSaving = upsertEntryMutation.isPending;

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!form.values || isSaving) return;

    upsertEntryMutation.mutate(
      { date, ...form.values },
      {
        onSuccess: () => {
          toast.success("Saved your day ♡");
          onSaved();
        },
        onError: (error) => {
          toast.error(getErrorMessage(error, "Couldn't save your day. Please try again."));
        },
      },
    );
  };

  return (
    <form onSubmit={handleSubmit} className="flex w-full flex-col items-center gap-6">
      <DiaryEntryFields
        form={form}
        disabled={isSaving}
        noteId="note"
        noteLabel={
          <>
            What&apos;s on your mind today?
          </>
        }
        notePlaceholder="Tell me about your day..."
        noteLabelClassName="text-sm font-semibold"
        collapsibleExtras
      />

      <div className="flex flex-col items-center gap-2">
        <Button
          type="submit"
          size="lg"
          disabled={!form.values || isSaving}
          className="w-full sm:w-auto sm:px-8"
        >
          {isSaving ? (
            <Spinner size="sm" className="border-primary-foreground border-t-transparent" />
          ) : (
            <>
              {existingEntry ? "Update my day" : "Save my day"}
            </>
          )}
        </Button>
        {onCancel && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={isSaving}
            onClick={onCancel}
            className="text-muted-foreground"
          >
            Cancel
          </Button>
        )}
      </div>
    </form>
  );
}
