import { cn } from "cn";

import { MoodAvatar } from "@/components/mood-diary/mood-avatar";
import { MOOD_META } from "@/components/mood-diary/mood.constants";
import type { Mood } from "@/features/diary/types/mood.types";

export interface FavoritesStats {
  /** Number of favorites loaded so far. */
  count: number;
  /** True while more pages exist, so `count` is a lower bound. */
  hasMore: boolean;
  songCount: number;
  /** Only known once every favorite is loaded; a partial count could name the wrong mood. */
  topMood?: Mood;
}

export function FavoritesHero({ stats }: { stats?: FavoritesStats }) {
  return (
    <header className="rounded-[2rem] bg-primary/20 px-6 py-8 shadow-sm ring-1 ring-foreground/5 sm:px-10 sm:py-10">
      <div className="relative flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-2">
          <span className="text-sm font-semibold text-primary-hover">
            Your treasure box
          </span>
          <h1 className="font-heading text-4xl text-foreground sm:text-5xl">Little treasures</h1>
          <p className="max-w-sm text-sm text-foreground/75">
            The days you wanted to keep forever, all tucked in one cozy box.
          </p>
        </div>

        {stats && stats.count > 0 && (
          <dl className="flex flex-wrap gap-2 sm:justify-end">
            <StatBubble label="treasures" value={`${stats.count}${stats.hasMore ? "+" : ""}`} />
            <StatBubble label="songs" value={String(stats.songCount)} />
            {stats.topMood && (
              <div className="flex items-center gap-2 rounded-2xl bg-surface/85 px-3 py-2 shadow-sm backdrop-blur-sm">
                <MoodAvatar mood={stats.topMood} className="size-9 p-0.5" />
                <div className="flex flex-col leading-tight">
                  <dt className="text-xs text-muted-foreground">top vibe</dt>
                  <dd className="text-base font-semibold text-foreground">{MOOD_META[stats.topMood].label}</dd>
                </div>
              </div>
            )}
          </dl>
        )}
      </div>
    </header>
  );
}

function StatBubble({ label, value }: { label: string; value: string }) {
  return (
    <div
      className={cn(
        // Column-reversed so the term comes first in the markup but the number reads on top.
        "flex min-w-20 flex-col-reverse items-center rounded-2xl bg-surface/85 px-4 py-2 shadow-sm backdrop-blur-sm",
      )}
    >
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="font-heading text-3xl text-foreground tabular-nums">{value}</dd>
    </div>
  );
}
