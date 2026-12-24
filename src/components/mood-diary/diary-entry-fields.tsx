"use client";

import { useState } from "react";
import { Camera, Music2 } from "lucide-react";
import { cn } from "cn";

import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Textarea } from "@/components/ui/textarea";
import { DiaryPhotoPicker, MAX_PHOTOS, useDiaryPhotos } from "@/components/mood-diary/diary-photo-picker";
import { MoodSelector } from "@/components/mood-diary/mood-selector";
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
  const { photos, addFiles, removePhoto, clearPhotos, isProcessing } = useDiaryPhotos();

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
    clearPhotos,
    isProcessingPhotos: isProcessing,
    values,
  };
}

export type DiaryEntryForm = ReturnType<typeof useDiaryEntryForm>;

interface DiaryEntryFieldsProps {
  form: DiaryEntryForm;
  disabled?: boolean;
  noteId: string;
  noteLabel: string;
  notePlaceholder: string;
  moodLabel: string;
}

export function DiaryEntryFields({ form, disabled = false, noteId, noteLabel, notePlaceholder, moodLabel }: DiaryEntryFieldsProps) {
  return (
    <>
      <MoodSelector value={form.mood} onChange={form.setMood} disabled={disabled} label={moodLabel} />
      <Field>
        <FieldLabel htmlFor={noteId}>{noteLabel}</FieldLabel>
        <NoteTextarea id={noteId} form={form} disabled={disabled} placeholder={notePlaceholder} className="min-h-40" />
      </Field>
      <DiaryExtras form={form} disabled={disabled} />
    </>
  );
}

interface NoteTextareaProps {
  id: string;
  form: DiaryEntryForm;
  disabled?: boolean;
  placeholder: string;
  className?: string;
}

export function NoteTextarea({ id, form, disabled, placeholder, className }: NoteTextareaProps) {
  return (
    <Textarea
      id={id}
      placeholder={placeholder}
      value={form.note}
      disabled={disabled}
      onChange={(event) => form.setNote(event.target.value)}
      className={cn(
        "resize-none rounded-[2px] border-0 bg-transparent px-0 py-0 font-serif text-lg leading-8 shadow-none focus-visible:shadow-[0_2px_0_var(--primary)] focus-visible:ring-0 md:text-xl md:leading-9 dark:bg-transparent",
        className,
      )}
    />
  );
}

export function DiaryExtras({ form, disabled = false }: { form: DiaryEntryForm; disabled?: boolean }) {
  const savedPhotoUrls = form.existingEntry?.photoUrls ?? [];
  const [isPhotoOpen, setIsPhotoOpen] = useState(savedPhotoUrls.length > 0 || form.photos.length > 0);
  const [isMusicOpen, setIsMusicOpen] = useState(form.song !== null);

  const toggles = [
    { label: "Add photos", icon: Camera, isOpen: isPhotoOpen, toggle: () => setIsPhotoOpen((open) => !open) },
    { label: "Add a song", icon: Music2, isOpen: isMusicOpen, toggle: () => setIsMusicOpen((open) => !open) },
  ];

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center gap-2">
        {toggles.map((toggle) => (
          <Button
            key={toggle.label}
            type="button"
            variant="ghost"
            aria-expanded={toggle.isOpen}
            onClick={toggle.toggle}
            className="text-muted-foreground"
          >
            <toggle.icon data-icon="inline-start" />
            {toggle.label}
          </Button>
        ))}
      </div>

      {isPhotoOpen && (
        <Field>
          <FieldLabel>
            Photos <span className="font-normal text-muted-foreground">(up to {MAX_PHOTOS})</span>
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
        <Field>
          <FieldLabel>Song of the day</FieldLabel>
          <SongPicker value={form.song} onChange={form.setSong} disabled={disabled} />
        </Field>
      )}
    </div>
  );
}
