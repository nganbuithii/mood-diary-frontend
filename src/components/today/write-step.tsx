"use client";

import type { FormEvent } from "react";

import { DiaryExtras, NoteTextarea, type DiaryEntryForm } from "@/components/mood-diary/diary-entry-fields";
import { MoodSelector } from "@/components/mood-diary/mood-selector";
import { Paper } from "@/components/notebook/paper";
import { ReturnPicker } from "@/components/today/return-picker";
import { Button } from "@/components/ui/button";
import type { Mood } from "@/features/diary/types/mood.types";
import type { ReturnChoice } from "@/features/diary/utils/page-return";

const HARD_DAY_MOODS: Mood[] = ["VERY_SAD", "SAD"];

interface WriteStepProps {
  form: DiaryEntryForm;
  day: Date;
  choice: ReturnChoice;
  isSaving: boolean;
  hasHardDayPage: boolean;
  isOpeningHardDayPage: boolean;
  onOpenHardDayPage: () => void;
  onDismissHardDayPage: () => void;
  onChoose: (choice: ReturnChoice) => void;
  onSave: () => void;
}

export function WriteStep({
  form,
  day,
  choice,
  isSaving,
  hasHardDayPage,
  isOpeningHardDayPage,
  onOpenHardDayPage,
  onDismissHardDayPage,
  onChoose,
  onSave,
}: WriteStepProps) {
  const isHardDay = form.mood !== null && HARD_DAY_MOODS.includes(form.mood);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (form.mood && !form.isProcessingPhotos && !isSaving) onSave();
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-9">
      <Paper className="px-6 py-8 motion-safe:animate-rise sm:p-13">
        <h1 tabIndex={-1} data-step-focus className="font-heading text-3xl leading-tight text-foreground outline-none sm:text-4xl">
          <label htmlFor="note">What happened today?</label>
        </h1>
        <p className="mt-2 mb-5 text-sm text-muted-foreground">Only you can read this. It stays in your diary.</p>
        <NoteTextarea id="note" form={form} placeholder="Start anywhere." className="min-h-56" />
        <div className="mt-6 border-t border-border pt-4">
          <DiaryExtras form={form} />
        </div>
      </Paper>

      <MoodSelector value={form.mood} onChange={form.setMood} label="How did today feel?" disabled={isSaving} />

      <div aria-live="polite" className="empty:hidden">
        {hasHardDayPage && isHardDay && (
          <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 rounded-md bg-deep px-6 py-5 text-on-deep motion-safe:animate-rise">
            <p className="flex-[1_1_16rem] font-serif text-xl leading-snug">You left something for a day like this.</p>
            <div className="flex gap-6">
              {[
                { label: "Open it", onClick: onOpenHardDayPage },
                { label: "Not now", onClick: onDismissHardDayPage },
              ].map((action) => (
                <button
                  key={action.label}
                  type="button"
                  disabled={isOpeningHardDayPage}
                  onClick={action.onClick}
                  className="min-h-11 rounded-sm font-semibold underline underline-offset-[5px] outline-offset-2 outline-on-deep focus-visible:outline-2 disabled:opacity-60"
                >
                  {action.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <ReturnPicker value={choice} day={day} disabled={isSaving} onChange={onChoose} />

      <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
        <Button type="submit" size="xl" className="px-6" disabled={!form.mood || form.isProcessingPhotos || isSaving}>
          {isSaving ? "Saving…" : "Save today's page"}
        </Button>
        {!form.mood && <span className="text-muted-foreground">Choose how today felt first. Words are optional.</span>}
      </div>
    </form>
  );
}
