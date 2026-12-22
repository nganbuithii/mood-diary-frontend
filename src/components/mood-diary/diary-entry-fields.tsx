"use client";

import { useState, type ReactNode } from "react";
import { Camera, Music2 } from "lucide-react";
import { cn } from "cn";

import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Textarea } from "@/components/ui/textarea";
import { DiaryPhotoPicker, MAX_PHOTOS, useDiaryPhotos } from "@/components/mood-diary/diary-photo-picker";
import { MoodSelector } from "@/components/mood-diary/mood-selector";
import { RULED_LINES } from "@/components/notebook/paper";
import { SongPicker } from "@/components/songs/song-picker";
import type { DiaryEntryDto } from "@/features/diary/types/diary-entry.types";
import type { UpsertDiaryEntryRequest } from "@/features/diary/types/diary-entry.types";
import type { Mood } from "@/features/diary/types/mood.types";
import type { Song } from "@/features/songs/types/song.types";

export type DiaryEntryValues = Omit<UpsertDiaryEntryRequest, "date">;

export function useDiaryEntryForm(existingEntry?: DiaryEntryDto, initialMood?: Mood) {
  const [mood, setMood] = useState<Mood | null>(existingEntry?.mood ?? initialMood ?? null);
  const [note, setNote] = useState(existingEntry?.note ?? "");
  const [song, setSong] = useState<Song | null>(existingEntry?.song ?? null);
  const { photos, addFiles, removePhoto, isProcessing } = useDiaryPhotos();

  const isSongChanged = song?.id !== existingEntry?.song?.id;
  const isDirty =
    mood !== (existingEntry?.mood ?? null) ||
    note.trim() !== (existingEntry?.note ?? "").trim() ||
    photos.length > 0 ||
    isSongChanged;

  const values: DiaryEntryValues | null =
    mood && isDirty && !isProcessing
      ? {
          mood,
          note: note.trim() || undefined,
          photos: photos.map((photo) => photo.file),
          songId: isSongChanged ? (song?.id ?? "") : undefined,
        }
      : null;

  return {
    existingEntry,
    mood,
    setMood,
    note,
    setNote,
    song,
    setSong,
    photos,
    addFiles,
    removePhoto,
    isProcessingPhotos: isProcessing,
    values,
  };
}

type DiaryEntryForm = ReturnType<typeof useDiaryEntryForm>;

interface DiaryEntryFieldsProps {
  form: DiaryEntryForm;
  disabled?: boolean;
  noteId: string;
  noteLabel: ReactNode;
  notePlaceholder: string;
  noteLabelClassName?: string;
  collapsibleExtras?: boolean;
  variant?: "default" | "paper";
  moodLabel?: string;
}

export function DiaryEntryFields({
  form,
  disabled = false,
  noteId,
  noteLabel,
  notePlaceholder,
  noteLabelClassName,
  collapsibleExtras = false,
  variant = "default",
  moodLabel = "How are you feeling today?",
}: DiaryEntryFieldsProps) {
  const isPaper = variant === "paper";
  const savedPhotoUrls = form.existingEntry?.photoUrls ?? [];
  const [isPhotoOpen, setIsPhotoOpen] = useState(!collapsibleExtras || savedPhotoUrls.length > 0);
  const [isMusicOpen, setIsMusicOpen] = useState(!collapsibleExtras || form.song !== null);

  const toggles = [
    { label: "Photo", icon: Camera, isOpen: isPhotoOpen, toggle: () => setIsPhotoOpen((open) => !open) },
    { label: "Music", icon: Music2, isOpen: isMusicOpen, toggle: () => setIsMusicOpen((open) => !open) },
  ];

  return (
    <>
      {isPaper ? (
        <div className="flex flex-col gap-3 text-left">
          <p aria-hidden className="text-sm text-muted-foreground">
            {moodLabel}
          </p>
          <MoodSelector value={form.mood} onChange={form.setMood} disabled={disabled} align="start" label={moodLabel} />
        </div>
      ) : (
        <MoodSelector value={form.mood} onChange={form.setMood} disabled={disabled} label={moodLabel} />
      )}

      <Field className="text-left">
        <FieldLabel htmlFor={noteId} className={cn(isPaper && "sr-only", noteLabelClassName)}>
          {noteLabel}
        </FieldLabel>
        <Textarea
          id={noteId}
          placeholder={notePlaceholder}
          rows={isPaper ? 6 : 4}
          value={form.note}
          disabled={disabled}
          onChange={(event) => form.setNote(event.target.value)}
          className={cn(
            isPaper &&
              `min-h-48 resize-none rounded-none border-0 bg-transparent px-0 py-0 text-base leading-8 shadow-none focus-visible:ring-0 md:text-base dark:bg-transparent ${RULED_LINES}`,
          )}
        />
      </Field>

      {collapsibleExtras && (
        <div className={cn("flex flex-wrap items-center gap-2", isPaper ? "justify-start" : "justify-center")}>
          {toggles.map((toggle) => (
            <Button
              key={toggle.label}
              type="button"
              variant="outline"
              size="sm"
              aria-expanded={toggle.isOpen}
              onClick={toggle.toggle}
              className={cn("gap-1.5 rounded-full", toggle.isOpen && "border-primary/60 bg-primary/10")}
            >
              <toggle.icon aria-hidden />
              {toggle.label}
            </Button>
          ))}
        </div>
      )}

      {isPhotoOpen && (
        <Field className="text-left">
          <FieldLabel>
            Add a few photos <span className="font-normal text-muted-foreground">(up to {MAX_PHOTOS})</span>
          </FieldLabel>
          <DiaryPhotoPicker
            photos={form.photos}
            savedPhotoUrls={savedPhotoUrls}
            disabled={disabled}
            isProcessing={form.isProcessingPhotos}
            onAddFiles={form.addFiles}
            onRemove={form.removePhoto}
          />
        </Field>
      )}

      {isMusicOpen && (
        <Field className="text-left">
          <FieldLabel>
            Song of the day <span className="font-normal text-muted-foreground">(optional)</span>
          </FieldLabel>
          <SongPicker value={form.song} onChange={form.setSong} disabled={disabled} />
        </Field>
      )}
    </>
  );
}
