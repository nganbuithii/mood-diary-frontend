import type { Mood } from "@/features/diary/types/mood.types";

export const MOODS: Mood[] = ["VERY_SAD", "SAD", "NEUTRAL", "HAPPY", "VERY_HAPPY"];

// Same 1–5 scale the backend uses for monthly mood scores.
export const MOOD_SCORE = Object.fromEntries(MOODS.map((mood, index) => [mood, index + 1])) as Record<Mood, number>;
