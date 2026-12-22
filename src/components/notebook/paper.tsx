import type { ComponentProps } from "react";
import { cn } from "cn";

export const RULED_LINES =
  "[background-attachment:local] [background-image:repeating-linear-gradient(to_bottom,transparent_0,transparent_calc(2rem-1px),var(--border)_calc(2rem-1px),var(--border)_2rem)]";

const SHEET_SHADOW =
  "shadow-[0_1px_2px_color-mix(in_oklch,var(--foreground),transparent_93%),0_20px_40px_-28px_color-mix(in_oklch,var(--foreground),transparent_70%)]";

interface PaperProps extends ComponentProps<"div"> {
  stacked?: boolean;
  margin?: boolean;
}

export function Paper({ stacked = false, margin = false, className, children, ...props }: PaperProps) {
  return (
    <div className="relative isolate w-full">
      {stacked && (
        <>
          <span aria-hidden className="absolute inset-x-4 -bottom-2.5 -z-20 h-full rounded-xl border border-border/50 bg-surface/80" />
          <span aria-hidden className="absolute inset-x-2 -bottom-1.5 -z-10 h-full rounded-xl border border-border/60 bg-surface" />
        </>
      )}
      <div className={cn("relative rounded-xl border border-border/70 bg-surface", SHEET_SHADOW, className)} {...props}>
        {margin && (
          <span aria-hidden className="absolute inset-y-0 left-10 hidden w-px bg-primary-hover/35 sm:block" />
        )}
        {children}
      </div>
    </div>
  );
}
