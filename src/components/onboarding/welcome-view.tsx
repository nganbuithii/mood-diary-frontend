"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BellRing, BookHeart, Lock, Mail } from "lucide-react";
import { toast } from "sonner";
import { cn } from "cn";

import { Button } from "@/components/ui/button";
import { Logo } from "@/components/layout/logo";
import { Paper } from "@/components/notebook/paper";
import { MoodSelector } from "@/components/mood-diary/mood-selector";
import { MOOD_META } from "@/components/mood-diary/mood.constants";
import type { Mood } from "@/features/diary/types/mood.types";
import { useCurrentUser } from "@/features/auth/hooks/use-current-user";
import { useUpdateReminderSettings } from "@/features/profile/hooks/use-reminder-settings";
import { browserTimeZone, formatReminderHour as formatHour } from "@/features/profile/utils/reminder-time";
import { getErrorMessage } from "@/lib/api/http-error";

const STEPS = ["welcome", "reminder", "first-page"] as const;
type Step = (typeof STEPS)[number];

const REMINDER_TIMES = [
  { hour: 8, label: "Morning" },
  { hour: 12, label: "Lunchtime" },
  { hour: 20, label: "Evening" },
  { hour: 22, label: "Before bed" },
];


export function WelcomeView() {
  const [step, setStep] = useState<Step>("welcome");
  const stepIndex = STEPS.indexOf(step);

  return (
    <main className="mx-auto flex min-h-svh w-full max-w-lg flex-col gap-8 px-4 py-8 sm:py-12">
      <header className="flex items-center justify-between gap-4">
        <Logo />
        <Link href="/home" className="text-sm text-muted-foreground hover:text-foreground">
          Skip for now
        </Link>
      </header>

      <div>
        <p className="sr-only" aria-live="polite">
          Step {stepIndex + 1} of {STEPS.length}
        </p>
        <div aria-hidden className="flex gap-1.5">
          {STEPS.map((item, index) => (
            <span
              key={item}
              className={cn(
                "h-1 flex-1 rounded-full transition-colors duration-500",
                index <= stepIndex ? "bg-primary-hover/70" : "bg-foreground/10",
              )}
            />
          ))}
        </div>
      </div>

      <Paper stacked className="px-6 py-8 sm:px-10 sm:py-10">
        <div key={step} className="motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-2 motion-safe:duration-500">
          {step === "welcome" && <WelcomeStep onNext={() => setStep("reminder")} />}
          {step === "reminder" && <ReminderStep onNext={() => setStep("first-page")} />}
          {step === "first-page" && <FirstPageStep />}
        </div>
      </Paper>
    </main>
  );
}

function StepHeading({
  eyebrow,
  title,
  focusOnMount = true,
  children,
}: {
  eyebrow?: string;
  title: string;
  focusOnMount?: boolean;
  children?: ReactNode;
}) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (focusOnMount) headingRef.current?.focus();
  }, [focusOnMount]);

  return (
    <div className="flex flex-col gap-2">
      {eyebrow && <p className="font-hand text-3xl text-foreground">{eyebrow}</p>}
      <h1 ref={headingRef} tabIndex={-1} className="font-heading text-3xl leading-tight text-foreground outline-none sm:text-4xl">
        {title}
      </h1>
      {children && <p className="text-sm leading-6 text-muted-foreground">{children}</p>}
    </div>
  );
}

const PROMISES = [
  { icon: BookHeart, title: "A page a day", text: "A mood, a few words, maybe a photo or a song. A minute is enough." },
  { icon: Mail, title: "Letters that arrive later", text: "Seal one for future you, or for someone dear, and pick the day it opens." },
  { icon: Lock, title: "Just for you", text: "No followers, no likes. Only you can read your pages." },
];

function WelcomeStep({ onNext }: { onNext: () => void }) {
  const name = useCurrentUser().data?.displayName;

  return (
    <div className="flex flex-col gap-8">
      <StepHeading eyebrow={name ? `Dear ${name},` : "Hello,"} title="Welcome to your diary" focusOnMount={false} />

      <ul className="flex flex-col gap-5">
        {PROMISES.map(({ icon: Icon, title, text }) => (
          <li key={title} className="flex gap-4">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/15 text-primary-hover">
              <Icon aria-hidden className="size-5" />
            </span>
            <div className="flex flex-col gap-0.5">
              <span className="font-medium text-foreground">{title}</span>
              <span className="text-sm text-muted-foreground">{text}</span>
            </div>
          </li>
        ))}
      </ul>

      <Button size="lg" className="self-start rounded-full px-6" onClick={onNext}>
        Let&apos;s begin
      </Button>
    </div>
  );
}

function ReminderStep({ onNext }: { onNext: () => void }) {
  const [hour, setHour] = useState(20);
  const updateSettings = useUpdateReminderSettings();

  const turnOn = () =>
    updateSettings.mutate(
      { enabled: true, hour, timeZone: browserTimeZone() },
      {
        onSuccess: () => {
          toast.success(`We'll nudge you at ${formatHour(hour)} ♡`);
          onNext();
        },
        onError: (error) => toast.error(getErrorMessage(error, "Couldn't save your reminder. Please try again.")),
      },
    );

  return (
    <div className="flex flex-col gap-8">
      <StepHeading title="A gentle nudge?">
        One short email, only on days you haven&apos;t written yet. Never more than once a day.
      </StepHeading>

      <div role="group" aria-label="Reminder time" className="grid grid-cols-2 gap-3">
        {REMINDER_TIMES.map((time) => {
          const isSelected = time.hour === hour;
          return (
            <button
              key={time.hour}
              type="button"
              aria-pressed={isSelected}
              onClick={() => setHour(time.hour)}
              className={cn(
                "flex flex-col items-start rounded-2xl border px-4 py-3 text-left transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring/50",
                isSelected
                  ? "border-primary-hover/60 bg-primary/10 text-foreground"
                  : "border-border text-muted-foreground hover:border-foreground/20 hover:text-foreground",
              )}
            >
              <span className="text-sm font-medium">{time.label}</span>
              <span className="text-xs tabular-nums">{formatHour(time.hour)}</span>
            </button>
          );
        })}
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <Button size="lg" className="rounded-full px-6" disabled={updateSettings.isPending} onClick={turnOn}>
          <BellRing data-icon="inline-start" />
          {updateSettings.isPending ? "Saving…" : `Remind me at ${formatHour(hour)}`}
        </Button>
        <Button variant="ghost" size="lg" className="rounded-full text-muted-foreground" onClick={onNext}>
          No reminders, thanks
        </Button>
      </div>

      <p className="text-xs text-muted-foreground">You can change this anytime in your profile.</p>
    </div>
  );
}

function FirstPageStep() {
  const router = useRouter();
  const [mood, setMood] = useState<Mood | null>(null);

  return (
    <div className="flex flex-col gap-8">
      <StepHeading eyebrow="Page 1" title="How are you feeling right now?">
        No right answer. This becomes the first page of your diary.
      </StepHeading>

      <MoodSelector value={mood} onChange={setMood} align="start" label="How are you feeling right now?" />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <Button
          size="lg"
          className="rounded-full px-6"
          disabled={!mood}
          onClick={() => mood && router.push(`/home?mood=${mood}`)}
        >
          {mood ? `Write about feeling ${MOOD_META[mood].label.toLowerCase()}` : "Pick a mood to start"}
        </Button>
        <Button variant="ghost" size="lg" className="rounded-full text-muted-foreground" render={<Link href="/home">I&apos;ll write later</Link>} />
      </div>
    </div>
  );
}
