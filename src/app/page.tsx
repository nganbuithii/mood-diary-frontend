import Link from "next/link";

import { SamplePage } from "@/components/landing/sample-page";
import { Footer } from "@/components/layout/footer";
import { PublicHeader } from "@/components/layout/public-header";
import { ServerWarmUp } from "@/components/layout/server-wake-up-gate";
import { MonthSeals } from "@/components/mood-diary/month-seals";
import { Paper } from "@/components/notebook/paper";
import { Button } from "@/components/ui/button";
import type { Mood } from "@/features/diary/types/mood.types";

const WIDTH = "mx-auto w-full max-w-6xl px-5";
const SECTION_TITLE = "font-heading text-3xl leading-[1.08] sm:text-[2.875rem]";

const SAMPLE_PATTERN: (Mood | null)[] = [
  "HAPPY", "NEUTRAL", null, "SAD", "HAPPY", "VERY_HAPPY", "NEUTRAL",
  "VERY_SAD", null, "NEUTRAL", "HAPPY", null, "SAD", "NEUTRAL",
];
const SAMPLE_WRITTEN_DAYS = 24;
const SAMPLE_MONTH = Array.from({ length: 30 }, (_, index) =>
  index < SAMPLE_WRITTEN_DAYS ? SAMPLE_PATTERN[index % SAMPLE_PATTERN.length] : null,
);

export default function LandingPage() {
  return (
    <div className="min-h-svh">
      <ServerWarmUp />
      <PublicHeader />

      <main>
        <section className={`${WIDTH} grid items-center gap-10 pt-6 pb-20 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-20 lg:pt-10 lg:pb-28`}>
          <div className="flex flex-col items-start gap-6">
            <h1 className="font-heading text-[2.5rem] leading-[1.08] sm:text-6xl lg:text-[4.25rem]">The diary that writes back</h1>
            <p className="max-w-[34ch] text-lg text-muted-foreground">
              A private diary for how each day feels. When you need them, your own words come back to you.
            </p>
            <Button size="xl" className="px-6" render={<Link href="/register">Write your first page</Link>} />
          </div>
          <div aria-live="polite">
            <SamplePage />
          </div>
        </section>

        <section className="bg-deep py-16 text-on-deep lg:py-28">
          <div className={`${WIDTH} grid items-start gap-10 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] lg:gap-20`}>
            <div className="flex flex-col gap-4">
              <h2 className={SECTION_TITLE}>Answer the person you were</h2>
              <p className="max-w-[34ch] text-lg text-on-deep/80">
                When a page returns, you can write a few lines back. Over the years, it becomes a conversation.
              </p>
            </div>
            <div className="text-foreground">
              <Paper className="p-6 pb-10 shadow-none sm:p-12">
                <p className="mb-5 text-sm text-muted-foreground">March 24</p>
                <div className="flex flex-col gap-3.5 font-serif text-lg leading-8 sm:text-xl sm:leading-9">
                  <p>I start the new job next week. I have ironed the same shirt twice.</p>
                  <p>
                    I keep thinking they picked me by mistake. If you are reading this and you are still there, tell me:
                    when did it stop feeling like that?
                  </p>
                </div>
              </Paper>
              <Paper className="-mt-3.5 ml-5 w-auto bg-envelope p-6 shadow-none sm:ml-24 sm:p-12">
                <p className="mb-5 text-sm text-muted-foreground">Your reply, nine months later</p>
                <p className="font-serif text-lg leading-8 sm:text-xl sm:leading-9">
                  Around week six. You fixed something nobody else could, and then you went to lunch.
                </p>
              </Paper>
            </div>
          </div>
        </section>

        <section className={`${WIDTH} grid items-center gap-10 py-16 lg:grid-cols-[minmax(0,7fr)_minmax(0,4fr)] lg:gap-20 lg:py-28`}>
          <MonthSeals label="Seals in a sample month" startsOn={1} days={SAMPLE_MONTH} className="max-lg:order-2" />
          <div className="flex flex-col gap-4">
            <h2 className={SECTION_TITLE}>A month, in wax</h2>
            <p className="max-w-[34ch] text-lg text-muted-foreground">
              Each day keeps the seal you chose. No scores and no streaks. An empty day is just a day.
            </p>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
