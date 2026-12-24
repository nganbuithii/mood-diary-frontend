"use client";

import type { FormEvent } from "react";

import { Envelope } from "@/components/letters/envelope";
import { Button } from "@/components/ui/button";
import type { Mood } from "@/features/diary/types/mood.types";
import { RETURN_CHOICES, returnAddress, returnDay, type ReturnChoice } from "@/features/diary/utils/page-return";
import { formatDate } from "@/lib/date";

const LABELS: Record<ReturnChoice, string> = {
  month: "In a month",
  year: "In a year",
  hard: "On a hard day",
  keep: "Just keep it",
};

function choiceHint(choice: ReturnChoice, day: Date) {
  if (choice === "hard") return "We'll ask before opening it";
  const returnsOn = returnDay(choice, day);
  return returnsOn ? formatDate(returnsOn, "longDate") : "Always in your diary";
}

interface SealStepProps {
  mood: Mood;
  day: Date;
  choice: ReturnChoice;
  isSaving: boolean;
  onChoose: (choice: ReturnChoice) => void;
  onPress: () => void;
  onBack: () => void;
}

export function SealStep({ mood, day, choice, isSaving, onChoose, onPress, onBack }: SealStepProps) {
  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    onPress();
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-10">
      <Envelope mood={mood} seal="none" address={returnAddress(choice, day)} className="mx-auto max-w-lg" />

      <fieldset disabled={isSaving} className="min-w-0">
        <legend className="mb-3 w-full text-center">
          <h1 tabIndex={-1} data-step-focus className="font-heading text-3xl leading-tight text-foreground outline-none sm:text-5xl">
            When should this page find you again?
          </h1>
        </legend>
        {RETURN_CHOICES.map((option) => (
          <label
            key={option}
            className="flex min-h-15 cursor-pointer items-center gap-3.5 border-b border-border font-serif text-lg text-foreground"
          >
            <input
              type="radio"
              name="return"
              value={option}
              checked={choice === option}
              onChange={() => onChoose(option)}
              className="size-5 shrink-0 accent-primary outline-offset-2 outline-primary focus-visible:outline-3"
            />
            {LABELS[option]}
            <span className="ml-auto text-right font-sans text-sm text-muted-foreground">{choiceHint(option, day)}</span>
          </label>
        ))}
      </fieldset>

      <div className="flex flex-wrap items-center gap-4">
        <Button type="submit" size="xl" className="px-6" disabled={isSaving}>
          {isSaving ? "Sealing…" : "Press the seal"}
        </Button>
        <Button type="button" size="xl" variant="link" className="text-muted-foreground" disabled={isSaving} onClick={onBack}>
          Back to the page
        </Button>
      </div>
    </form>
  );
}
