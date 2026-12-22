"use client";

import Link from "next/link";
import { BookOpen, Camera, ChevronLeft, ChevronRight, Heart, Music2, Sun, TrendingUp } from "lucide-react";

import { PageSection, PageShell } from "@/components/layout/page-shell";
import { MemoryTile } from "@/components/memories/memory-tile";
import { MoodAvatar } from "@/components/mood-diary/mood-avatar";
import { MOOD_META } from "@/components/mood-diary/mood.constants";
import { Paper } from "@/components/notebook/paper";
import { SongArtwork } from "@/components/songs/song-artwork";
import { Button } from "@/components/ui/button";
import { EmptyState, ErrorState } from "@/components/ui/empty-state";
import { Spinner } from "@/components/ui/spinner";
import { ShareYearButton } from "@/components/year/share-year-button";
import { YearPixels } from "@/components/year/year-pixels";
import { useYearEntries } from "@/features/diary/hooks/use-year-entries";
import { summarizeYear, type MonthTally } from "@/features/diary/utils/year-summary";
import type { DiaryEntryDto } from "@/features/diary/types/diary-entry.types";
import { formatDate } from "@/lib/date";
import { useToday } from "@/lib/hooks/use-today";
import { pluralize } from "@/lib/utils";

const FAVORITES_SHOWN = 8;
const SONGS_SHOWN = 12;

function monthName(year: number, tally: MonthTally) {
  return formatDate(new Date(year, tally.month, 1), "month");
}

export function YearInPagesView({ year }: { year: number }) {
  const today = useToday();
  const currentYear = today.getFullYear();
  const { entries, isPending, isError, refetch } = useYearEntries(year);

  if (year > currentYear) {
    return (
      <PageShell width="medium" className="py-16">
        <EmptyState
          title={`${year} hasn't started yet`}
          description="Its pages are still blank. Come back when there's something written."
          action={<Button render={<Link href={`/year/${currentYear}`}>See {currentYear} in pages</Link>} />}
        />
      </PageShell>
    );
  }

  return (
    <PageShell className="gap-12 py-10">
      <YearNav year={year} currentYear={currentYear} />
      {isError ? (
        <ErrorState message="Couldn't open this year. Please try again." onRetry={refetch} />
      ) : isPending ? (
        <div className="flex justify-center py-24">
          <Spinner />
        </div>
      ) : (
        <YearContent year={year} entries={entries} today={today} />
      )}
    </PageShell>
  );
}

function YearNav({ year, currentYear }: { year: number; currentYear: number }) {
  return (
    <nav aria-label="Years" className="-mb-8 flex items-center justify-between gap-2">
      <Button
        variant="ghost"
        className="rounded-full text-muted-foreground"
        render={
          <Link href={`/year/${year - 1}`}>
            <ChevronLeft data-icon="inline-start" />
            {year - 1}
          </Link>
        }
      />
      {year < currentYear && (
        <Button
          variant="ghost"
          className="rounded-full text-muted-foreground"
          render={
            <Link href={`/year/${year + 1}`}>
              {year + 1}
              <ChevronRight data-icon="inline-end" />
            </Link>
          }
        />
      )}
    </nav>
  );
}

function YearContent({ year, entries, today }: { year: number; entries: DiaryEntryDto[]; today: Date }) {
  const summary = summarizeYear(entries, year, today);
  const moodByDate = new Map(entries.map((entry) => [entry.date, entry.mood]));
  const isCurrentYear = year === today.getFullYear();
  const topMood = summary.topMood ? MOOD_META[summary.topMood] : null;

  if (summary.pages === 0) {
    return (
      <EmptyState
        illustration={<BookOpen aria-hidden className="size-10 text-muted-foreground" />}
        title={`No pages in ${year}`}
        description={isCurrentYear ? "This year's book is still open. Whenever you write a day, it lands here." : "This year's book stayed closed, and that's okay."}
        action={isCurrentYear ? <Button render={<Link href="/home">Write today&apos;s page</Link>} /> : undefined}
      />
    );
  }

  return (
    <>
      <header className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-2">
          <span className="text-sm font-semibold text-primary-hover">Year in pages</span>
          <h1 className="font-heading text-7xl leading-none text-foreground sm:text-8xl">{year}</h1>
          <p className="max-w-md text-base text-muted-foreground">
            You wrote <span className="font-semibold text-foreground">{pluralize(summary.pages, "page")}</span> across{" "}
            {pluralize(summary.daysSoFar, "day")}
            {isCurrentYear ? " so far" : ""}.
            {topMood && <> Most of them felt {topMood.label.toLowerCase()}.</>}
          </p>
        </div>
        <ShareYearButton summary={summary} moodByDate={moodByDate} today={today} />
      </header>

      <Paper stacked className="p-4 sm:p-8">
        <YearPixels summary={summary} moodByDate={moodByDate} today={today} />
      </Paper>

      <PageSection title="Little highlights">
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          <Highlight icon={<TrendingUp />} value={pluralize(summary.longestRun, "day")} label="Longest run of pages" />
          {summary.busiestMonth && (
            <Highlight
              icon={<BookOpen />}
              value={monthName(year, summary.busiestMonth)}
              label={`Most written: ${pluralize(summary.busiestMonth.pages, "page")}`}
            />
          )}
          {summary.brightestMonth && (
            <Highlight icon={<Sun />} value={monthName(year, summary.brightestMonth)} label="Your brightest month" />
          )}
          {summary.favorites.length > 0 && (
            <Highlight icon={<Heart />} value={String(summary.favorites.length)} label="Days you kept close" />
          )}
          {summary.photoCount > 0 && (
            <Highlight icon={<Camera />} value={String(summary.photoCount)} label="Photos tucked in" />
          )}
          {summary.songs.length > 0 && (
            <Highlight icon={<Music2 />} value={String(summary.songs.length)} label="Songs on the soundtrack" />
          )}
        </ul>
      </PageSection>

      {topMood && summary.topMood && (
        <section className="flex items-center gap-4 rounded-xl border border-border/70 bg-surface p-5">
          <MoodAvatar mood={summary.topMood} className="size-14 shrink-0" />
          <div className="flex flex-col gap-0.5">
            <h2 className="font-heading text-2xl text-foreground">Mostly {topMood.label.toLowerCase()}</h2>
            <p className="text-sm text-muted-foreground">
              {topMood.label} showed up on {pluralize(summary.moodCounts[summary.topMood], "page")}, more than any other
              feeling this year.
            </p>
          </div>
        </section>
      )}

      {summary.favorites.length > 0 && (
        <PageSection title="Days you kept close" description="The pages you marked with a heart.">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
            {summary.favorites.slice(0, FAVORITES_SHOWN).map((entry, index) => (
              <MemoryTile key={entry.id} entry={entry} index={index} />
            ))}
          </div>
          {summary.favorites.length > FAVORITES_SHOWN && (
            <Button
              variant="link"
              className="self-start px-0"
              render={<Link href="/memories?favorite=true">See all {summary.favorites.length} favorites</Link>}
            />
          )}
        </PageSection>
      )}

      {summary.songs.length > 0 && (
        <PageSection title="Soundtrack of your year">
          <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {summary.songs.slice(0, SONGS_SHOWN).map((song) => (
              <li key={song.id} className="flex items-center gap-3 rounded-xl border border-border/70 bg-surface p-2.5">
                <SongArtwork url={song.artworkUrl} className="size-12 rounded-md" />
                <span className="flex min-w-0 flex-col">
                  <span className="truncate text-sm font-medium text-foreground">{song.title}</span>
                  <span className="truncate text-xs text-muted-foreground">{song.artist}</span>
                </span>
              </li>
            ))}
          </ul>
          {summary.songs.length > SONGS_SHOWN && (
            <p className="text-sm text-muted-foreground">and {pluralize(summary.songs.length - SONGS_SHOWN, "more song")}.</p>
          )}
        </PageSection>
      )}
    </>
  );
}

function Highlight({ icon, value, label }: { icon: React.ReactNode; value: string; label: string }) {
  return (
    <li className="flex flex-col gap-2 rounded-xl border border-border/70 bg-surface p-4">
      <span aria-hidden className="text-primary-hover [&_svg]:size-4">
        {icon}
      </span>
      <span className="font-heading text-2xl leading-tight text-foreground">{value}</span>
      <span className="text-xs text-muted-foreground">{label}</span>
    </li>
  );
}
