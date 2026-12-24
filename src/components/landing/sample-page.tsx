"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";

import { WaxSeal } from "@/components/mood-diary/wax-seal";
import { Paper } from "@/components/notebook/paper";
import { Button } from "@/components/ui/button";

const WORDS = "flex flex-col gap-3.5 font-serif text-lg leading-8 sm:text-xl sm:leading-9";
const PAGE_HEADER = "mb-5 flex items-center justify-between gap-4 text-sm text-muted-foreground";

export function SamplePage() {
  const [isOpen, setIsOpen] = useState(false);
  const pageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) pageRef.current?.focus({ preventScroll: true });
  }, [isOpen]);

  if (isOpen) {
    return (
      <Paper
        key="open"
        ref={pageRef}
        role="article"
        aria-label="Sample page from August"
        tabIndex={-1}
        className="px-6 py-8 outline-none motion-safe:animate-rise sm:p-12"
      >
        <div className={PAGE_HEADER}>
          <p>August 14, kept for a hard day</p>
          <WaxSeal mood="HAPPY" className="w-14" />
        </div>
        <div className={WORDS}>
          <p>Today was good, so I am leaving some of it here for you.</p>
          <p>
            We ate on the steps because the table was covered in Lam&apos;s drawings. Nobody looked at a phone. You
            laughed until you had to sit down.
          </p>
          <p>It was an ordinary day. You get more of those.</p>
        </div>
        <div className="mt-7 border-t border-border pt-6">
          <Button size="xl" className="px-6" render={<Link href="/register">Leave one for yourself</Link>} />
        </div>
      </Paper>
    );
  }

  return (
    <div className="flex flex-col gap-8">
      <Paper role="article" aria-label="Sample page from today" className="px-6 py-8 sm:p-12">
        <div className={PAGE_HEADER}>
          <p>Today</p>
          <WaxSeal mood="SAD" className="w-14" />
        </div>
        <div className={WORDS}>
          <p>Rain all day. I said I was fine four times and meant it once.</p>
          <p>I went to bed at nine and it felt like a prize.</p>
        </div>
      </Paper>
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 rounded-md bg-deep px-6 py-5 text-on-deep">
        <p className="flex-[1_1_14rem] font-serif text-xl leading-snug">You left something for a day like this.</p>
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="min-h-11 cursor-pointer rounded-sm font-semibold underline underline-offset-[5px] outline-offset-2 outline-on-deep focus-visible:outline-2"
        >
          Open it
        </button>
      </div>
    </div>
  );
}
