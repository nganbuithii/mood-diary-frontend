import type { Mood } from "@/features/diary/types/mood.types";

export interface MoodMeta {
  value: Mood;
  label: string;
  bgClass: string;
  bgClassMuted: string;
  bgClassSoft: string;
  chartBgClass: string;
  inkClass: string;
}

export const MOOD_OPTIONS: MoodMeta[] = [
  {
    value: "VERY_SAD",
    label: "Terrible",
    bgClass: "bg-mood-very-sad",
    bgClassMuted: "bg-mood-very-sad/60",
    bgClassSoft: "bg-mood-very-sad/30",
    chartBgClass: "bg-chart-mood-very-sad",
    inkClass: "text-ink-mood-very-sad",
  },
  {
    value: "SAD",
    label: "Blue",
    bgClass: "bg-mood-sad",
    bgClassMuted: "bg-mood-sad/60",
    bgClassSoft: "bg-mood-sad/30",
    chartBgClass: "bg-chart-mood-sad",
    inkClass: "text-ink-mood-sad",
  },
  {
    value: "NEUTRAL",
    label: "Okay",
    bgClass: "bg-mood-neutral",
    bgClassMuted: "bg-mood-neutral/60",
    bgClassSoft: "bg-mood-neutral/30",
    chartBgClass: "bg-chart-mood-neutral",
    inkClass: "text-ink-mood-neutral",
  },
  {
    value: "HAPPY",
    label: "Happy",
    bgClass: "bg-mood-happy",
    bgClassMuted: "bg-mood-happy/60",
    bgClassSoft: "bg-mood-happy/30",
    chartBgClass: "bg-chart-mood-happy",
    inkClass: "text-ink-mood-happy",
  },
  {
    value: "VERY_HAPPY",
    label: "Loved",
    bgClass: "bg-mood-very-happy",
    bgClassMuted: "bg-mood-very-happy/60",
    bgClassSoft: "bg-mood-very-happy/30",
    chartBgClass: "bg-chart-mood-very-happy",
    inkClass: "text-ink-mood-very-happy",
  },
];

export const MOOD_META: Record<Mood, MoodMeta> = Object.fromEntries(
  MOOD_OPTIONS.map((option) => [option.value, option]),
) as Record<Mood, MoodMeta>;
