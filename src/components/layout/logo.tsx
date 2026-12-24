import { cn } from "cn";

/** The wordmark, signed by hand. */
export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("inline-block pr-1.5 font-signature text-[2.25rem] leading-10 whitespace-nowrap text-foreground", className)}>
      Mood Diary
    </span>
  );
}
