import Link from "next/link";
import { BookOpen, Heart, SearchX, type LucideIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import type { DiaryFeedFilters } from "@/features/diary/types/diary-feed.types";

interface MemoriesEmptyStateProps {
  filters: DiaryFeedFilters;
  onClearFilters: () => void;
}

export function MemoriesEmptyState({ filters, onClearFilters }: MemoriesEmptyStateProps) {
  const favoritesOnly = filters.favorite && !filters.mood && !filters.month;
  const hasFilters = Boolean(filters.mood || filters.month || filters.favorite);

  if (favoritesOnly) {
    return (
      <EmptyState
        illustration={<Illustration icon={Heart} />}
        title="No favorites yet"
        description="Tap the ♡ on any memory to keep it here."
        action={<ClearButton onClick={onClearFilters}>Browse all memories</ClearButton>}
      />
    );
  }

  if (hasFilters) {
    return (
      <EmptyState
        illustration={<Illustration icon={SearchX} />}
        title="No memories match these filters"
        description="Try another mood or month."
        action={<ClearButton onClick={onClearFilters}>Clear filters</ClearButton>}
      />
    );
  }

  return (
    <EmptyState
      illustration={<Illustration icon={BookOpen} />}
      title="Your scrapbook is still empty"
      description="Write about your day and it'll show up here as a little polaroid."
      action={<Button className="rounded-full" render={<Link href="/home">Write today&apos;s page</Link>} />}
    />
  );
}

function Illustration({ icon: Icon }: { icon: LucideIcon }) {
  return (
    <span aria-hidden className="flex size-14 items-center justify-center rounded-full bg-primary/15 text-primary-hover">
      <Icon className="size-6" />
    </span>
  );
}

function ClearButton({ onClick, children }: { onClick: () => void; children: React.ReactNode }) {
  return (
    <Button type="button" variant="outline" className="rounded-full" onClick={onClick}>
      {children}
    </Button>
  );
}
