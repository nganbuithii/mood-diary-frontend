import { MOODS } from "@/features/diary/constants/mood.constants";
import type { DiaryEntryDto } from "@/features/diary/types/diary-entry.types";
import type { Mood } from "@/features/diary/types/mood.types";
import type { Song } from "@/features/songs/types/song.types";
import { daysBetween } from "@/lib/date";

export interface MonthTally {
  month: number;
  pages: number;
  moodCounts: Record<Mood, number>;
  topMood: Mood | null;
}

export interface YearSummary {
  year: number;
  pages: number;
  daysSoFar: number;
  moodCounts: Record<Mood, number>;
  topMood: Mood | null;
  months: MonthTally[];
  busiestMonth: MonthTally | null;
  photoCount: number;
  songs: Song[];
  favorites: DiaryEntryDto[];
}

function countMoods(entries: DiaryEntryDto[]) {
  const counts = Object.fromEntries(MOODS.map((mood) => [mood, 0])) as Record<Mood, number>;
  for (const entry of entries) counts[entry.mood] += 1;
  return counts;
}

// A tie means no single mood came out on top, same as the monthly stats.
function topMoodOf(counts: Record<Mood, number>): Mood | null {
  const max = Math.max(...MOODS.map((mood) => counts[mood]));
  const leaders = MOODS.filter((mood) => counts[mood] === max);
  return max > 0 && leaders.length === 1 ? leaders[0] : null;
}

export function summarizeYear(entries: DiaryEntryDto[], year: number, today: Date): YearSummary {
  const sorted = entries.filter((entry) => entry.date.startsWith(`${year}-`)).sort((a, b) => a.date.localeCompare(b.date));
  const firstDay = new Date(year, 0, 1);
  const lastDay = year === today.getFullYear() ? today : new Date(year, 11, 31);

  const months: MonthTally[] = Array.from({ length: 12 }, (_, month) => {
    const inMonth = sorted.filter((entry) => Number(entry.date.slice(5, 7)) === month + 1);
    const moodCounts = countMoods(inMonth);
    return { month, pages: inMonth.length, moodCounts, topMood: topMoodOf(moodCounts) };
  });

  const written = months.filter((tally) => tally.pages > 0);
  const busiestMonth = written.reduce<MonthTally | null>((best, tally) => (!best || tally.pages > best.pages ? tally : best), null);

  const songs = new Map<string, Song>();
  for (const entry of sorted) if (entry.song && !songs.has(entry.song.id)) songs.set(entry.song.id, entry.song);

  const moodCounts = countMoods(sorted);
  return {
    year,
    pages: sorted.length,
    daysSoFar: daysBetween(firstDay, lastDay) + 1,
    moodCounts,
    topMood: topMoodOf(moodCounts),
    months,
    busiestMonth,
    photoCount: sorted.reduce((sum, entry) => sum + entry.photoUrls.length, 0),
    songs: [...songs.values()],
    favorites: sorted.filter((entry) => entry.isFavorite).reverse(),
  };
}
