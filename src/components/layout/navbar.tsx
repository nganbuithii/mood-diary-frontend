"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "cn";

import { Logo } from "@/components/layout/logo";
import { UserMenu } from "@/components/layout/user-menu";
import { useReadyLetterCount } from "@/features/letters/hooks/use-letters";
import { pluralize } from "@/lib/utils";

const NAV_LINKS = [
  { href: "/home", label: "Today" },
  { href: "/diary", label: "Diary" },
  { href: "/memories", label: "Memories" },
  { href: "/letters", label: "Letters" },
] as const;

function isActivePath(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function Navbar() {
  return (
    <header className="sticky top-0 z-20 border-b border-border/60 bg-surface/90 backdrop-blur supports-[backdrop-filter]:bg-surface/75">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center gap-8 px-4 sm:px-6 lg:px-10">
        <Link
          href="/home"
          aria-label="Mood Diary home"
          className="group shrink-0 rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
        >
          <Logo className="[&_svg]:size-10" wordmarkClassName="text-[1.9rem]" />
        </Link>

        <NavTabs className="hidden md:flex" />

        <div className="ml-auto">
          <UserMenu />
        </div>
      </div>

      <div className="mx-auto w-full max-w-6xl px-4 pb-2.5 sm:px-6 md:hidden">
        <NavTabs className="flex justify-between" />
      </div>
    </header>
  );
}

function NavTabs({ className }: { className?: string }) {
  const pathname = usePathname();
  const readyLetters = useReadyLetterCount();

  return (
    <nav aria-label="Main" className={cn("items-center gap-6 lg:gap-8", className)}>
      {NAV_LINKS.map(({ href, label }) => {
        const isActive = isActivePath(pathname, href);
        const badge = href === "/letters" && readyLetters > 0 ? readyLetters : 0;
        return (
          <Link
            key={href}
            href={href}
            aria-current={isActive ? "page" : undefined}
            aria-label={badge ? `${label}, ${pluralize(badge, "letter")} ready to open` : undefined}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-sm px-1 text-[0.95rem] leading-none font-semibold whitespace-nowrap transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring/50",
              isActive ? "text-foreground" : "text-muted-foreground hover:text-foreground",
            )}
          >
            <span className={cn(isActive && "underline decoration-primary-hover decoration-2 underline-offset-8")}>
              {label}
            </span>
            {badge > 0 && (
              <span
                aria-hidden
                className="flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-primary-hover px-1 text-[0.65rem] font-bold text-primary-foreground"
              >
                {badge}
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );
}
