"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AtSign, Lock, UserRound } from "lucide-react";
import { cn } from "cn";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { ConfirmBar } from "@/components/ui/confirm-bar";
import { TextField } from "@/components/ui/form-field";
import { BackLink, PageHeader, PageShell } from "@/components/layout/page-shell";
import { DeliveryDayPicker } from "@/components/letters/delivery-day-picker";
import { Envelope } from "@/components/letters/envelope";
import {
  LetterBodyField,
  PROMPTS_FOR_SOMEONE,
  type LetterBodyFieldHandle,
} from "@/components/letters/letter-body-field";
import { SealingScene } from "@/components/letters/sealing-scene";
import { MoodSelector } from "@/components/mood-diary/mood-selector";
import { MOOD_META } from "@/components/mood-diary/mood.constants";
import type { Mood } from "@/features/diary/types/mood.types";
import { useCurrentUser } from "@/features/auth/hooks/use-current-user";
import {
  clearLetterDraft,
  readLetterDraft,
  useAutosaveLetterDraft,
  type LetterRecipient,
} from "@/features/letters/hooks/use-letter-draft";
import { useCreateLetter } from "@/features/letters/hooks/use-letters";
import { useSendLetter } from "@/features/letters/hooks/use-sent-letters";
import { MAX_LETTER_LENGTH, MAX_RECIPIENT_NAME_LENGTH } from "@/features/letters/types/letter.types";
import {
  defaultDeliveryDay,
  deliverAtFor,
  envelopeAddress,
  formatOpeningTime,
  timeUntilLabel,
} from "@/features/letters/utils/letter-dates";
import { getErrorMessage } from "@/lib/api/http-error";
import { formatDate } from "@/lib/date";
import { DAY_MS } from "@/lib/constants/time";
import { useToday } from "@/lib/hooks/use-today";

const subscribeNoop = () => () => {};
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const CANCEL_LOCK_MS = DAY_MS;

export function NewLetterView({ recipient }: { recipient: LetterRecipient }) {
  const isClient = useSyncExternalStore(subscribeNoop, () => true, () => false);
  return isClient ? <LetterComposer key={recipient} recipient={recipient} /> : null;
}

function RecipientSwitch({ recipient }: { recipient: LetterRecipient }) {
  const options = [
    { value: "me", label: "Future me", href: "/letters/new" },
    { value: "someone", label: "Someone else", href: "/letters/new?to=someone" },
  ] as const;

  return (
    <nav aria-label="Who is this letter for?" className="flex w-fit gap-1 rounded-full bg-muted/70 p-1">
      {options.map((option) => (
        <Link
          key={option.value}
          href={option.href}
          replace
          aria-current={option.value === recipient ? "page" : undefined}
          className={cn(
            "rounded-full px-4 py-1.5 text-sm font-medium text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50",
            option.value === recipient && "bg-surface text-foreground shadow-sm",
          )}
        >
          {option.label}
        </Link>
      ))}
    </nav>
  );
}

function LetterComposer({ recipient }: { recipient: LetterRecipient }) {
  const router = useRouter();
  const createLetter = useCreateLetter();
  const sendLetter = useSendLetter();
  const bodyRef = useRef<LetterBodyFieldHandle>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const user = useCurrentUser().data;
  const isForSomeone = recipient === "someone";

  const today = useToday();
  const [restoredDraft] = useState(() => readLetterDraft(today, recipient));
  const [body, setBody] = useState(restoredDraft?.body ?? "");
  const [mood, setMood] = useState<Mood | null>(restoredDraft?.mood ?? null);
  const [deliveryDay, setDeliveryDay] = useState(() => restoredDraft?.deliveryDay ?? defaultDeliveryDay(today));
  const [recipientName, setRecipientName] = useState(restoredDraft?.recipientName ?? "");
  const [recipientEmail, setRecipientEmail] = useState(restoredDraft?.recipientEmail ?? "");
  const [emailError, setEmailError] = useState<string>();
  const [isConfirming, setIsConfirming] = useState(false);
  const [isSealing, setIsSealing] = useState(false);
  const [isSceneDone, setIsSceneDone] = useState(false);
  const handleSceneDone = useCallback(() => setIsSceneDone(true), []);

  const isPending = createLetter.isPending || sendLetter.isPending;
  const isDraftSaved = useAutosaveLetterDraft(
    isForSomeone ? { body, mood, deliveryDay, recipientName, recipientEmail } : { body, mood, deliveryDay },
    { recipient, paused: createLetter.isSuccess || sendLetter.isSuccess },
  );

  const trimmed = body.trim();
  const name = recipientName.trim();
  const toEmail = recipientEmail.trim();
  const canSeal =
    trimmed.length > 0 && body.length <= MAX_LETTER_LENGTH && (!isForSomeone || toEmail.length > 0) && !isPending;

  const greeting = isForSomeone ? `Dear ${name || "friend"},` : undefined;
  const signOff = isForSomeone ? `With love, ${user?.displayName ?? "me"} ♡` : undefined;
  const address = isForSomeone ? `To: ${name || toEmail || "someone dear"}` : envelopeAddress(deliverAtFor(deliveryDay));
  const canCancelUntil = new Date(new Date(deliverAtFor(deliveryDay)).getTime() - CANCEL_LOCK_MS);

  const hasAnnouncedDraft = useRef(false);
  useEffect(() => {
    if (!restoredDraft || hasAnnouncedDraft.current) return;
    hasAnnouncedDraft.current = true;
    toast("Picked up where you left off.");
  }, [restoredDraft]);

  const startOver = () => {
    setBody("");
    setMood(null);
    setIsConfirming(false);
    clearLetterDraft(recipient);
    bodyRef.current?.focus();
  };

  const sealedPath = createLetter.data
    ? `/letters?sealed=${createLetter.data.id}`
    : sendLetter.data
      ? `/letters?sent=${sendLetter.data.id}`
      : null;
  useEffect(() => {
    if (isSceneDone && sealedPath) router.push(sealedPath);
  }, [isSceneDone, sealedPath, router]);

  const seal = () => {
    setIsSealing(true);
    setIsSceneDone(false);
    const letter = { body: trimmed, deliverAt: deliverAtFor(deliveryDay), moodAtWriting: mood ?? undefined };
    const callbacks = {
      onSuccess: () => clearLetterDraft(recipient),
      onError: (error: Error) => {
        setIsSealing(false);
        setIsConfirming(false);
        toast.error(getErrorMessage(error, "Couldn't seal your letter. Please try again."));
      },
    };
    if (isForSomeone) {
      sendLetter.mutate({ ...letter, recipientEmail: toEmail, recipientName: name || undefined }, callbacks);
    } else {
      createLetter.mutate(letter, callbacks);
    }
  };

  const recipientProblem = () => {
    if (!EMAIL_PATTERN.test(toEmail)) return "That email doesn't look quite right.";
    if (user && toEmail.toLowerCase() === user.email.toLowerCase()) {
      return "That's your own email. To write to yourself, choose Future me above.";
    }
    return undefined;
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!canSeal) return;
    if (isForSomeone) {
      const problem = recipientProblem();
      setEmailError(problem);
      if (problem) {
        emailRef.current?.focus();
        return;
      }
    }
    setIsConfirming(true);
  };

  if (isSealing) {
    return (
      <PageShell width="medium" className="gap-6">
        <SealingScene
          mood={mood}
          deliveryDay={deliveryDay}
          onSealed={handleSceneDone}
          address={isForSomeone ? address : undefined}
          greeting={greeting}
          recipient={isForSomeone ? name || "them" : undefined}
        />
      </PageShell>
    );
  }

  return (
    <PageShell width="medium" className="gap-6">
      <div className="flex items-center justify-between gap-3">
        <BackLink href="/letters">Letterbox</BackLink>
        <span aria-live="polite" className="text-xs text-muted-foreground">
          {isDraftSaved && "Draft saved on this device ✓"}
        </span>
      </div>

      <RecipientSwitch recipient={recipient} />

      {isForSomeone ? (
        <PageHeader
          title="A letter to someone dear"
          description="It stays sealed until the day you pick. They'll get a short note today that it's on its way, and the letter itself on the day."
        />
      ) : (
        <PageHeader
          title="A letter to future you"
          description="Write freely. No one else will ever read it, and you won't either until the day it arrives."
        />
      )}

      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-10">
        {isForSomeone && (
          <fieldset className="flex flex-col gap-3">
            <legend className="sr-only">Who is it for?</legend>
            <div className="grid gap-4 sm:grid-cols-2">
              <TextField
                id="recipient-name"
                label="Their name"
                icon={<UserRound />}
                placeholder="Optional"
                autoComplete="off"
                maxLength={MAX_RECIPIENT_NAME_LENGTH}
                value={recipientName}
                disabled={isPending}
                onChange={(event) => setRecipientName(event.target.value)}
              />
              <TextField
                ref={emailRef}
                id="recipient-email"
                label="Their email"
                icon={<AtSign />}
                type="email"
                inputMode="email"
                autoComplete="off"
                placeholder="name@example.com"
                value={recipientEmail}
                disabled={isPending}
                error={emailError ? { message: emailError } : undefined}
                onChange={(event) => {
                  setRecipientEmail(event.target.value);
                  setEmailError(undefined);
                }}
              />
            </div>
            <p className="text-xs text-muted-foreground">
              We only use it to deliver this letter, and never show them your email. Every note has a link to stop
              letters from Mood Diary.
            </p>
          </fieldset>
        )}

        <LetterBodyField
          ref={bodyRef}
          value={body}
          disabled={isPending}
          onChange={setBody}
          greeting={greeting}
          signOff={signOff}
          placeholder={isForSomeone ? "There's something I want you to know…" : undefined}
          prompts={isForSomeone ? PROMPTS_FOR_SOMEONE : undefined}
        />

        <section aria-labelledby="envelope-title" className="flex flex-col gap-5">
          <div className="flex flex-col gap-0.5">
            <h2 id="envelope-title" className="font-heading text-2xl text-foreground">
              Address the envelope
            </h2>
            <p className="text-sm text-muted-foreground">Pick the day it arrives, and how you feel as you seal it.</p>
          </div>

          <div className="grid items-start gap-8 sm:grid-cols-[minmax(0,15rem)_minmax(0,1fr)]">
            <figure className="m-0 flex flex-col items-center gap-3 sm:sticky sm:top-24">
              <Envelope mood={mood} address={address} className="max-w-60" />
              <figcaption aria-live="polite" className="flex flex-col items-center text-center">
                <span className="text-xs text-muted-foreground">Arrives</span>
                <span className="font-heading text-xl leading-tight text-foreground">
                  {formatDate(deliveryDay, "weekdayDate")}
                </span>
                <span className="text-xs text-muted-foreground">
                  at {formatOpeningTime()} · {timeUntilLabel(deliverAtFor(deliveryDay), today)}
                </span>
              </figcaption>
            </figure>

            <div className="flex flex-col gap-8">
              <div role="group" aria-labelledby="arrives-title" className="flex flex-col gap-3">
                <h3 id="arrives-title" className="text-sm font-semibold text-foreground">
                  When should it arrive?
                </h3>
                <DeliveryDayPicker value={deliveryDay} onChange={setDeliveryDay} />
              </div>

              <div role="group" aria-labelledby="feeling-title" className="flex flex-col gap-3">
                <div className="flex flex-col">
                  <h3 id="feeling-title" className="text-sm font-semibold text-foreground">
                    How are you feeling right now?
                  </h3>
                  <p className="text-xs text-muted-foreground">Optional. It colors the wax seal.</p>
                </div>
                <div className="flex flex-col items-start gap-2">
                  <MoodSelector value={mood} onChange={setMood} align="start" label="How are you feeling right now?" />
                  {mood && (
                    <Button
                      type="button"
                      variant="link"
                      size="sm"
                      className="px-0 text-muted-foreground"
                      onClick={() => setMood(null)}
                    >
                      Feeling {MOOD_META[mood].label.toLowerCase()} · clear
                    </Button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        {isConfirming ? (
          <ConfirmBar
            icon={<Lock aria-hidden className="mt-0.5 size-4 shrink-0 text-primary-hover" />}
            message={
              isForSomeone ? (
                <>
                  Ready to seal? {name || toEmail} gets a note today that a letter from you is on its way, and can open
                  it on <span className="font-medium">{formatDate(deliveryDay, "weekdayDate")}</span>.{" "}
                  {canCancelUntil > new Date()
                    ? `You can still cancel it until ${formatDate(canCancelUntil, "weekdayDate")}.`
                    : "It arrives so soon that it can't be cancelled once sealed."}
                </>
              ) : (
                <>
                  Ready to seal? You won&apos;t be able to read or change it until{" "}
                  <span className="font-medium">{formatDate(deliveryDay, "weekdayDate")}</span>.
                  {user?.email && <> That morning we&apos;ll send a note to {user.email}.</>}
                </>
              )
            }
            confirmLabel="Seal it"
            cancelLabel="Keep writing"
            pendingLabel="Sealing…"
            isPending={isPending}
            onConfirm={seal}
            onCancel={() => setIsConfirming(false)}
          />
        ) : (
          <div className="flex flex-col-reverse items-stretch gap-3 sm:flex-row sm:items-center sm:justify-between">
            {trimmed ? (
              <Button
                type="button"
                variant="link"
                className="self-center text-muted-foreground hover:text-destructive"
                onClick={startOver}
              >
                Start over
              </Button>
            ) : (
              <span className="text-center text-xs text-muted-foreground sm:text-left">
                {isForSomeone && !toEmail ? "Add their email and a few words" : "Write a few words to seal your letter"}
              </span>
            )}
            <Button type="submit" size="lg" className="rounded-full" disabled={!canSeal}>
              <Lock data-icon="inline-start" />
              Seal this letter
            </Button>
          </div>
        )}
      </form>
    </PageShell>
  );
}
