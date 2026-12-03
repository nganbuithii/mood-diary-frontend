import Image from "next/image";
import { cn } from "cn";

export function LogoMark({ className }: { className?: string }) {
  return (
    <Image
      src="/images/logo-mark.png"
      alt=""
      aria-hidden
      width={186}
      height={184}
      priority
      className={cn("size-9 object-contain mono:brightness-0 mono:dark:invert", className)}
    />
  );
}

export function Logo({ className, wordmarkClassName }: { className?: string; wordmarkClassName?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-1.5", className)}>
      <LogoMark className="shrink-0 transition-transform duration-300 group-hover:-rotate-6 motion-reduce:transition-none" />
      <span className={cn("font-heading text-2xl leading-none whitespace-nowrap text-foreground", wordmarkClassName)}>
        Mood <span className="text-primary-hover">Diary</span>
      </span>
    </span>
  );
}
