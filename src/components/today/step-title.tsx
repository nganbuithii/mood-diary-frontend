import type { ReactNode } from "react";

export function StepTitle({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-3 text-center">
      <h1 tabIndex={-1} data-step-focus className="font-heading text-4xl leading-[1.08] text-foreground outline-none sm:text-6xl">
        {title}
      </h1>
      {children && <p className="max-w-[34ch] text-lg text-muted-foreground">{children}</p>}
    </div>
  );
}
