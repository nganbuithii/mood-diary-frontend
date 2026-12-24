import type { ReactNode } from "react";
import { cn } from "cn";

import { WaxSeal } from "@/components/mood-diary/wax-seal";
import { Paper } from "@/components/notebook/paper";

interface AuthSplitLayoutProps {
  tagline: ReactNode;
  mobileSubtitle: ReactNode;
  formColumnClassName: string;
  children: ReactNode;
}

export function AuthSplitLayout({ tagline, mobileSubtitle, formColumnClassName, children }: AuthSplitLayoutProps) {
  return (
    <div className="flex min-h-svh w-full items-center justify-center px-6 py-10 lg:px-12 lg:py-16">
      <div className={cn("grid w-full max-w-6xl items-center gap-10 lg:gap-12", formColumnClassName)}>
        <div className="relative hidden flex-col items-center justify-center overflow-hidden px-12 py-16 lg:flex">
          <div className="relative z-10 flex max-w-md flex-col items-center gap-6 text-center">
            <Paper aria-hidden className="mb-8 px-10 py-9 text-left">
              <WaxSeal mood="HAPPY" className="mb-5 ml-auto w-14" />
              <p className="font-serif text-xl leading-9 text-foreground">
                Today was good, so I am leaving some of it here for you.
              </p>
            </Paper>
            <p className="font-heading text-2xl text-foreground">
              {tagline}
            </p>
          </div>
        </div>

        <div className="relative mx-auto flex w-full flex-col items-center gap-6 overflow-hidden">
          <div className="relative z-10 flex flex-col items-center gap-1 text-center lg:hidden">
            <span className="font-heading text-3xl text-foreground">
              Mood Diary
            </span>
            <p className="text-sm text-muted-foreground">{mobileSubtitle}</p>
          </div>
          <div className="relative z-10 w-full">{children}</div>
        </div>
      </div>
    </div>
  );
}

export function AuthCenteredLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-svh w-full items-center justify-center px-6 py-10 sm:py-16">
      {children}
    </div>
  );
}
