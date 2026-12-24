import type { ComponentProps } from "react";
import { cn } from "cn";

export function Paper({ className, ...props }: ComponentProps<"div">) {
  return <div className={cn("relative w-full rounded-[4px] bg-surface shadow-[0_14px_0_var(--edge)]", className)} {...props} />;
}
