import type { Mood } from "@/features/diary/types/mood.types";

export interface MoodMeta {
  value: Mood;
  label: string;
  chartBgClass: string;
}

export const MOOD_OPTIONS: MoodMeta[] = [
  { value: "VERY_SAD", label: "Terrible", chartBgClass: "bg-chart-mood-very-sad" },
  { value: "SAD", label: "Blue", chartBgClass: "bg-chart-mood-sad" },
  { value: "NEUTRAL", label: "Okay", chartBgClass: "bg-chart-mood-neutral" },
  { value: "HAPPY", label: "Happy", chartBgClass: "bg-chart-mood-happy" },
  { value: "VERY_HAPPY", label: "Loved", chartBgClass: "bg-chart-mood-very-happy" },
];

export const MOOD_META: Record<Mood, MoodMeta> = Object.fromEntries(
  MOOD_OPTIONS.map((option) => [option.value, option]),
) as Record<Mood, MoodMeta>;
