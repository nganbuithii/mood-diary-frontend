"use client";

import { useEffect } from "react";
import { PageShell } from "@/components/layout/page-shell";
import { LetterboxCard } from "@/components/letters/letterbox-card";
import { LittleMemoryCard } from "@/components/mood-diary/little-memory-card";
import { ThisWeekCard } from "@/components/home/this-week-card";
import { TodayPage } from "@/components/home/today-page";
import { YearInPagesCard } from "@/components/year/year-in-pages-card";
import { RecentMemoriesSection } from "@/components/mood-diary/recent-memories-section";
import { useCurrentUser } from "@/features/auth/hooks/use-current-user";
import type { Mood } from "@/features/diary/types/mood.types";

function getGreeting(hour: number) {
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

export function HomeView({ initialMood }: { initialMood?: Mood }) {
  const { data: currentUser } = useCurrentUser();

  useEffect(() => {
    if (initialMood) window.history.replaceState(null, "", "/home");
  }, [initialMood]);
  const greeting = getGreeting(new Date().getHours());

  return (
    <PageShell className="gap-10 py-10">
      <section className="flex flex-col gap-1">
        <h1 className="font-heading text-4xl text-foreground sm:text-5xl">
          {greeting}
          {currentUser ? `, ${currentUser.displayName}` : ""}
        </h1>
        <p className="text-sm text-muted-foreground sm:text-base">Every feeling deserves a little space.</p>
      </section>

      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] lg:gap-10">
        <TodayPage initialMood={initialMood} />

        <aside className="flex flex-col gap-6">
          <ThisWeekCard />
          <YearInPagesCard />
          <LittleMemoryCard />
          <LetterboxCard />
        </aside>
      </div>

      <RecentMemoriesSection />
    </PageShell>
  );
}
