"use client";

import { cn } from "cn";

import { useThemePalette } from "@/lib/hooks/use-theme-preference";
import type { ThemePalette } from "@/lib/theme";

const OPTIONS: { value: ThemePalette; label: string; swatch: string }[] = [
  { value: "pastel", label: "Pastel", swatch: "bg-[conic-gradient(#efa6b5_0_33%,#c9b8e4_0_66%,#b8d4e3_0)]" },
  { value: "mono", label: "Mono", swatch: "bg-[linear-gradient(90deg,#111_50%,#fff_50%)]" },
];

export function PaletteSwitcher() {
  const [palette, setPalette] = useThemePalette();

  return (
    <div role="radiogroup" aria-label="Style" className="flex shrink-0 gap-0.5 rounded-full bg-muted p-0.5">
      {OPTIONS.map(({ value, label, swatch }) => {
        const isSelected = palette === value;
        return (
          <button
            key={value}
            type="button"
            role="radio"
            aria-checked={isSelected}
            onClick={() => setPalette(value)}
            className={cn(
              "flex h-7 items-center gap-1.5 rounded-full px-2.5 text-xs font-semibold transition-all outline-none focus-visible:ring-2 focus-visible:ring-ring/60",
              isSelected ? "bg-surface text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground",
            )}
          >
            <span aria-hidden className={cn("size-3.5 rounded-full border border-border", swatch)} />
            {label}
          </button>
        );
      })}
    </div>
  );
}
