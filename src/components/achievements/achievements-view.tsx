"use client";

import { useState } from "react";

import { ErrorState } from "@/components/ui/empty-state";
import { Progress } from "@/components/ui/progress";
import { Spinner } from "@/components/ui/spinner";
import { PageHeader, PageShell } from "@/components/layout/page-shell";
import { AchievementBadge } from "@/components/achievements/achievement-badge";
import { AchievementDialog } from "@/components/achievements/achievement-dialog";
import { ACHIEVEMENT_META } from "@/components/achievements/achievement.constants";
import { MonthBadge } from "@/components/achievements/month-badge";
import {
  badgeNumber,
  isKnownAchievement,
  isNewAchievement,
  nextTier,
} from "@/features/achievements/constants/achievement.constants";
import { useAchievements, useMarkAchievementSeen } from "@/features/achievements/hooks/use-achievements";
import type { AchievementStatsDto, KnownAchievementDto } from "@/features/achievements/types/achievement.types";
import { pluralize } from "@/lib/utils";

export function AchievementsView() {
  const { data, isPending, isError, refetch } = useAchievements();
  const { mutate: markSeen } = useMarkAchievementSeen();
  const [openId, setOpenId] = useState<string | null>(null);

  const achievements = (data?.achievements ?? []).filter(isKnownAchievement);
  const opened = achievements.find((item) => item.id === openId) ?? null;

  const open = (achievement: KnownAchievementDto) => {
    setOpenId(achievement.id);
    if (isNewAchievement(achievement)) markSeen(achievement.id);
  };

  return (
    <PageShell width="medium" glows={["bg-secondary/20", "bg-primary/15"]}>
      <PageHeader
        title={
          <>
            <span aria-hidden>♡</span> Achievements
          </>
        }
        description="Little badges for little habits. They never go away, so there's no rush ♡"
      />

      {isError && !data ? (
        <ErrorState message="Couldn't load your badges. Please try again." onRetry={() => refetch()} />
      ) : isPending || !data ? (
        <div className="flex justify-center py-24">
          <Spinner />
        </div>
      ) : (
        <div className="flex flex-col gap-10">
          <Section title="Overview">
            <Overview
              stats={data.stats}
              streak={achievements.find((item) => item.id === "streak")}
              badgesEarned={
                achievements.filter((item) => item.level > 0).length + data.monthly.filter((item) => item.earned).length
              }
            />
          </Section>

          <Section title="Monthly badges" description="Write 10 pages in a month to keep its badge">
            <ul className="-mx-4 flex gap-4 overflow-x-auto px-4 pt-1 pb-2 sm:mx-0 sm:px-0">
              {data.monthly.map((badge) => (
                <MonthBadge key={badge.month} badge={badge} />
              ))}
            </ul>
          </Section>

          <Section title="Achievements">
            <ul className="grid grid-cols-3 gap-x-3 gap-y-6 sm:grid-cols-4">
              {achievements.map((achievement) => {
                const meta = ACHIEVEMENT_META[achievement.id];
                const isLocked = achievement.level === 0;
                const isNew = isNewAchievement(achievement);
                return (
                  <li key={achievement.id}>
                    <button
                      type="button"
                      onClick={() => open(achievement)}
                      aria-label={`${meta.name}, ${isLocked ? "not earned yet" : `level ${achievement.level}`}${isNew ? ", new" : ""}`}
                      className="group flex w-full flex-col items-center gap-2 rounded-2xl p-2 text-center outline-none focus-visible:ring-2 focus-visible:ring-ring/60"
                    >
                      <span className="relative block w-full max-w-28">
                        <AchievementBadge
                          image={meta.image}
                          toneClass={meta.toneClass}
                          number={badgeNumber(achievement)}
                          isLocked={isLocked}
                          className="transition-transform duration-200 group-hover:-translate-y-1 group-hover:-rotate-2 motion-reduce:transition-none motion-reduce:group-hover:translate-y-0 motion-reduce:group-hover:rotate-0"
                        />
                        {isNew && (
                          <span
                            aria-hidden
                            className="absolute -top-1 -right-1 rotate-6 rounded-md bg-primary-hover px-1.5 py-0.5 text-[0.65rem] font-black tracking-wide text-primary-foreground uppercase shadow-sm"
                          >
                            New
                          </span>
                        )}
                      </span>
                      <span aria-hidden className="flex flex-col">
                        <span className="text-sm font-bold text-foreground">{meta.name}</span>
                        <span className="text-xs text-muted-foreground">
                          {isLocked ? "Not yet" : `Level ${achievement.level}`}
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </Section>
        </div>
      )}

      <AchievementDialog achievement={opened} onClose={() => setOpenId(null)} />
    </PageShell>
  );
}

function Section({ title, description, children }: { title: string; description?: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-col gap-0.5">
        <h2 className="text-sm font-extrabold tracking-[0.12em] text-muted-foreground uppercase">{title}</h2>
        {description && <p className="text-xs text-muted-foreground">{description}</p>}
      </div>
      {children}
    </section>
  );
}

interface OverviewProps {
  stats: AchievementStatsDto;
  streak: KnownAchievementDto | undefined;
  badgesEarned: number;
}

function Overview({ stats, streak, badgesEarned }: OverviewProps) {
  const next = streak ? nextTier(streak) : null;

  return (
    <div className="grid overflow-hidden rounded-2xl border border-border/50 bg-surface shadow-[0_2px_0_var(--color-border)] sm:grid-cols-[1.35fr_1fr]">
      <div className="flex flex-col justify-center gap-3 bg-primary/15 px-5 py-4">
        <p className="flex items-baseline gap-2 text-foreground">
          <span aria-hidden className="text-3xl leading-none">
            🔥
          </span>
          <span className="font-heading text-6xl leading-none">{stats.currentStreak}</span>
          <span className="text-sm font-bold">day streak</span>
        </p>
        {!streak ? null : next === null ? (
          <p className="text-xs text-muted-foreground">You&apos;ve reached the top Warm streak badge ✦</p>
        ) : (
          <div className="flex flex-col gap-1.5">
            <Progress
              value={stats.currentStreak / next}
              label={`${stats.currentStreak} of ${pluralize(next, "day")} toward the next Warm streak badge`}
              className="h-2 bg-surface/70"
            />
            <p className="text-xs text-muted-foreground">
              {stats.currentStreak} / {pluralize(next, "day")} toward your next Warm streak badge ♡
            </p>
          </div>
        )}
      </div>
      <dl className="grid grid-cols-3 divide-x divide-dashed divide-border/50 border-t border-dashed border-border/50 sm:grid-cols-1 sm:divide-x-0 sm:divide-y sm:border-t-0 sm:border-l sm:px-4">
        <OverviewStat label="Best streak" value={stats.longestStreak} />
        <OverviewStat label="Pages written" value={stats.totalPages} />
        <OverviewStat label="Badges earned" value={badgesEarned} />
      </dl>
    </div>
  );
}

function OverviewStat({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex flex-col-reverse items-center justify-center gap-0.5 px-2 py-3 sm:flex-row sm:justify-between sm:px-0 sm:py-2">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="text-lg leading-tight font-extrabold text-foreground">{value}</dd>
    </div>
  );
}
