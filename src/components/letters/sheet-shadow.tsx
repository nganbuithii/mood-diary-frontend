import { cn } from "cn";

const CURL = "absolute bottom-4 h-24 w-[56%] shadow-[0_15px_14px_var(--shade)]";

/** Lies under a letter so its bottom corners look slightly lifted off the desk. */
export function SheetShadow({ className }: { className?: string }) {
  return (
    <span aria-hidden className={cn("pointer-events-none absolute inset-0 -z-10", className)}>
      <span className={cn(CURL, "left-2.5 origin-bottom-right -rotate-2")} />
      <span className={cn(CURL, "right-2.5 origin-bottom-left rotate-2")} />
      <span className="absolute inset-0 rounded-[2px] shadow-[0_1px_2px_var(--shade),0_10px_28px_-6px_var(--shade)]" />
    </span>
  );
}
