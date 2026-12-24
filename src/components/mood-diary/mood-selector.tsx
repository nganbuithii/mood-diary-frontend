"use client";

import { useId } from "react";
import { cn } from "cn";

import { MOOD_OPTIONS } from "@/components/mood-diary/mood.constants";
import { WaxSeal } from "@/components/mood-diary/wax-seal";
import type { Mood } from "@/features/diary/types/mood.types";

interface MoodSelectorProps {
  value: Mood | null;
  onChange: (mood: Mood) => void;
  disabled?: boolean;
  label: string;
  hideLabel?: boolean;
}

export function MoodSelector({ value, onChange, disabled = false, label, hideLabel = false }: MoodSelectorProps) {
  const name = useId();

  return (
    <fieldset disabled={disabled} className="w-full min-w-0">
      <legend className={cn("mb-3.5 font-semibold text-foreground", hideLabel && "sr-only")}>{label}</legend>
      <div className="grid max-w-xl grid-cols-5 gap-2">
        {MOOD_OPTIONS.map((mood) => (
          <label key={mood.value} className="group relative flex cursor-pointer flex-col items-center gap-2 has-disabled:cursor-default">
            <input
              type="radio"
              name={name}
              value={mood.value}
              checked={value === mood.value}
              onChange={() => onChange(mood.value)}
              className="peer absolute inset-0 cursor-[inherit] opacity-0"
            />
            <WaxSeal
              mood={mood.value}
              className="w-[min(4.25rem,86%)] rounded-full outline-offset-4 outline-primary transition-transform group-hover:-translate-y-1 peer-checked:scale-[1.14] peer-focus-visible:outline-3 motion-reduce:transition-none"
            />
            <span className="text-sm font-semibold text-muted-foreground underline-offset-[5px] peer-checked:text-foreground peer-checked:underline">
              {mood.label}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
