"use client";

import { cn } from "cn";

import { MoodAvatar } from "@/components/mood-diary/mood-avatar";
import { MOOD_OPTIONS } from "@/components/mood-diary/mood.constants";
import type { Mood } from "@/features/diary/types/mood.types";

interface MoodSelectorProps {
  value: Mood | null;
  onChange: (mood: Mood) => void;
  disabled?: boolean;
  align?: "center" | "start";
  label?: string;
}

export function MoodSelector({
  value,
  onChange,
  disabled = false,
  align = "center",
  label = "How are you feeling today?",
}: MoodSelectorProps) {
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={cn("flex flex-wrap gap-3 sm:gap-4", align === "center" ? "justify-center" : "justify-start")}
    >
      {MOOD_OPTIONS.map((mood) => {
        const isSelected = value === mood.value;
        return (
          <button
            key={mood.value}
            type="button"
            role="radio"
            aria-checked={isSelected}
            disabled={disabled}
            onClick={() => onChange(mood.value)}
            className="group flex flex-col items-center gap-1.5 rounded-full border-0 outline-none transition-transform hover:-translate-y-0.5 focus:outline-none focus-visible:outline-none active:outline-none disabled:pointer-events-none"
          >
            <MoodAvatar
              mood={mood.value}
              className={cn(
                "flex size-12 items-center justify-center p-1 transition-all sm:size-14",
                isSelected
                  ? "scale-110 ring-2 ring-primary-hover ring-offset-2 ring-offset-surface"
                  : "group-hover:scale-105",
                "group-focus-visible:ring-2 group-focus-visible:ring-ring/60 group-focus-visible:ring-offset-2 group-focus-visible:ring-offset-surface",
              )}
            />
            <span
              className={cn(
                "text-xs text-muted-foreground transition-colors",
                isSelected && "font-medium text-foreground",
              )}
            >
              {mood.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}
