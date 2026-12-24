import { cn } from "cn";

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("font-heading text-[1.35rem] leading-none whitespace-nowrap text-foreground", className)}>Mood Diary</span>
  );
}
