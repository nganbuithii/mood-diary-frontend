import type { ReactNode } from "react";

export const LEGAL_UPDATED_ON = "December 22, 2026";

export function LegalDocument({ title, intro, children }: { title: string; intro: ReactNode; children: ReactNode }) {
  return (
    <article className="flex flex-col gap-10">
      <header className="flex flex-col gap-3">
        <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">Last updated {LEGAL_UPDATED_ON}</p>
        <h1 className="font-heading text-4xl text-foreground sm:text-5xl">{title}</h1>
        <p className="text-base leading-7 text-muted-foreground">{intro}</p>
      </header>
      <div className="flex flex-col gap-8">{children}</div>
    </article>
  );
}

export function LegalSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3 text-[0.95rem] leading-7 text-foreground/85 [&_li]:ml-5 [&_li]:list-disc [&_li]:pl-1 [&_strong]:font-semibold [&_strong]:text-foreground [&_ul]:flex [&_ul]:flex-col [&_ul]:gap-1.5">
      <h2 className="font-heading text-2xl text-foreground">{title}</h2>
      {children}
    </section>
  );
}
