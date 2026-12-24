"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AtSign, Lock, ShieldCheck } from "lucide-react";
import { cn } from "cn";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { ConfirmBar } from "@/components/ui/confirm-bar";
import { TextField } from "@/components/ui/form-field";
import { BackLink, PageHeader, PageShell } from "@/components/layout/page-shell";
import { DeliveryDayPicker } from "@/components/letters/delivery-day-picker";
import { Envelope } from "@/components/letters/envelope";
import { PostedFromField } from "@/components/letters/posted-from-field";
import {
  LetterBodyField,
  PROMPTS_FOR_SOMEONE,
  type LetterBodyFieldHandle,
} from "@/components/letters/letter-body-field";
import { SignatureField } from "@/components/letters/signature-field";
import { SealingScene } from "@/components/letters/sealing-scene";
import { SongPicker } from "@/components/songs/song-picker";
import { MoodSelector } from "@/components/mood-diary/mood-selector";
import { MOOD_META } from "@/components/mood-diary/mood.constants";
import type { Mood } from "@/features/diary/types/mood.types";
import type { Song } from "@/features/songs/types/song.types";
import { useCurrentUser } from "@/features/auth/hooks/use-current-user";
import {
  clearLetterDraft,
  readLetterDraft,
  useAutosaveLetterDraft,
  type LetterRecipient,
} from "@/features/letters/hooks/use-letter-draft";
import { ANONYMOUS_SENDER } from "@/features/letters/constants/letter.constants";
import type { Province } from "@/features/letters/constants/provinces";
import { useLastPlace } from "@/features/letters/hooks/use-last-place";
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
const RECIPIENT_PLACEHOLDER = "their name";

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
            option.value === recipient && "bg-surface text-foreground shadow-sm ring-1 ring-foreground/10",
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
  const [song, setSong] = useState<Song | null>(restoredDraft?.song ?? null);
  const [deliveryDay, setDeliveryDay] = useState(() => restoredDraft?.deliveryDay ?? defaultDeliveryDay(today));
  const [isAnonymous, setIsAnonymous] = useState(restoredDraft?.isAnonymous ?? false);
  const [lastPlace, setLastPlace] = useLastPlace();
  // An anonymous letter never picks up the remembered place: it could give the writer away.
  const [anonymousPlace, setAnonymousPlace] = useState<Province | null>(null);
  const [postedFrom, setPostedFrom] = isAnonymous ? [anonymousPlace, setAnonymousPlace] : [lastPlace, setLastPlace];
  const [recipientName, setRecipientName] = useState(restoredDraft?.recipientName ?? "");
  const [recipientEmail, setRecipientEmail] = useState(restoredDraft?.recipientEmail ?? "");
  const [emailError, setEmailError] = useState<string>();
  const [isConfirming, setIsConfirming] = useState(false);
  const [isSealing, setIsSealing] = useState(false);
  const [isSceneDone, setIsSceneDone] = useState(false);
  const handleSceneDone = useCallback(() => setIsSceneDone(true), []);

  const isPending = createLetter.isPending || sendLetter.isPending;
  const isDraftSaved = useAutosaveLetterDraft(
    isForSomeone
      ? { body, mood, song, deliveryDay, recipientName, recipientEmail, isAnonymous }
      : { body, mood, song, deliveryDay },
    { recipient, paused: createLetter.isSuccess || sendLetter.isSuccess },
  );

  const trimmed = body.trim();
  const name = recipientName.trim();
  const toEmail = recipientEmail.trim();
  const canSeal =
    trimmed.length > 0 && body.length <= MAX_LETTER_LENGTH && (!isForSomeone || toEmail.length > 0) && !isPending;

  const greeting = isForSomeone ? `Dear ${name || "you"},` : undefined;
  const signOff = isForSomeone ? `With love, ${isAnonymous ? ANONYMOUS_SENDER : (user?.displayName ?? "me")} ♡` : undefined;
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
    setSong(null);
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
    const letter = {
      body: trimmed,
      deliverAt: deliverAtFor(deliveryDay),
      moodAtWriting: mood ?? undefined,
      postedFrom: postedFrom ?? undefined,
      songId: song?.id,
    };
    const callbacks = {
      onSuccess: () => clearLetterDraft(recipient),
      onError: (error: Error) => {
        setIsSealing(false);
        setIsConfirming(false);
        toast.error(getErrorMessage(error, "Couldn't seal your letter. Please try again."));
      },
    };
    if (isForSomeone) {
      sendLetter.mutate({ ...letter, recipientEmail: toEmail, recipientName: name || undefined, isAnonymous }, callbacks);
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
      <PageShell width="medium" className="max-sm:overflow-x-clip gap-6">
        <SealingScene
          mood={mood}
          deliveryDay={deliveryDay}
          postedFrom={postedFrom}
          onSealed={handleSceneDone}
          address={isForSomeone ? address : undefined}
          greeting={greeting}
          recipient={isForSomeone ? name || "them" : undefined}
        />
      </PageShell>
    );
  }

  const nameGreeting = (
    <div className="flex min-w-0 items-baseline font-hand text-3xl leading-relaxed">
      <label htmlFor="recipient-name">Dear</label>
      <span className="relative ml-2 inline-block max-w-[55vw] min-w-12">
        {/* Sizes the field to the name, so nothing is clipped and the comma stays beside it. */}
        <span aria-hidden className="invisible block overflow-hidden px-1.5 whitespace-pre">
          {recipientName || RECIPIENT_PLACEHOLDER}
        </span>
        <input
          id="recipient-name"
          value={recipientName}
          disabled={isPending}
          maxLength={MAX_RECIPIENT_NAME_LENGTH}
          autoComplete="off"
          placeholder={RECIPIENT_PLACEHOLDER}
          onChange={(event) => setRecipientName(event.target.value)}
          className="absolute inset-0 size-full border-b border-dashed border-foreground/25 bg-transparent px-1.5 text-foreground outline-none placeholder:text-muted-foreground/60 focus-visible:border-primary-hover"
        />
      </span>
      <span aria-hidden>,</span>
    </div>
  );

  return (
    <PageShell width="medium" className="max-sm:overflow-x-clip gap-6 pb-0">
      <BackLink href="/letters">Letterbox</BackLink>

      <div className="flex flex-col gap-4">
        <RecipientSwitch recipient={recipient} />
        <PageHeader
          title={isForSomeone ? "A letter to someone dear" : "A letter to future you"}
          description={
            isForSomeone
              ? "Sealed until the day you choose. They'll hear it's coming today, and read it then."
              : "Write freely. No one else will read it, and you won't either until it arrives."
          }
        />
      </div>

      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-12">
        <LetterBodyField
          ref={bodyRef}
          value={body}
          disabled={isPending}
          onChange={setBody}
          greeting={isForSomeone ? nameGreeting : undefined}
          signOff={signOff}
          placeholder={isForSomeone ? "There's something I want you to know…" : undefined}
          prompts={isForSomeone ? PROMPTS_FOR_SOMEONE : undefined}
        />

        <section aria-labelledby="song-title" className="flex flex-col gap-3">
          <div className="flex flex-col gap-0.5">
            <h2 id="song-title" className="font-heading text-2xl text-foreground">
              Tuck in a song
            </h2>
            <p className="text-sm text-muted-foreground">
              Optional. {isForSomeone ? "They" : "You"} can play it while reading, once the letter is open.
            </p>
          </div>
          <div className="max-w-md">
            <SongPicker
              value={song}
              onChange={setSong}
              disabled={isPending}
              label="Goes with this letter"
              prompt="Choose a song"
              hint="Something that sounds like these words"
            />
          </div>
        </section>

        <section aria-labelledby="envelope-title" className="flex flex-col gap-6">
          <div className="flex flex-col gap-0.5">
            <h2 id="envelope-title" className="font-heading text-2xl text-foreground">
              Address the envelope
            </h2>
            <p className="text-sm text-muted-foreground">
              {isForSomeone ? "Where it goes, when it arrives, and the marks on it." : "When it arrives, and the marks on it."}
            </p>
          </div>

          <div className="grid items-start gap-8 sm:grid-cols-[minmax(0,15rem)_minmax(0,1fr)]">
            <figure className="m-0 flex flex-col items-center gap-3 sm:sticky sm:top-24">
              <Envelope mood={mood} address={address} postedOn={today} postedFrom={postedFrom} className="max-w-60" />
              <figcaption className="text-center text-xs text-muted-foreground">
                Arrives at {formatOpeningTime()} · {timeUntilLabel(deliverAtFor(deliveryDay), today)}
              </figcaption>
            </figure>

            <div className="flex flex-col gap-8">
              {isForSomeone && (
                <div className="flex flex-col gap-2">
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
                  <p className="flex items-start gap-1.5 text-xs text-muted-foreground">
                    <ShieldCheck aria-hidden className="mt-px size-3.5 shrink-0" />
                    Used only to deliver this letter. They never see your email, and can stop letters anytime.
                  </p>
                </div>
              )}

              {isForSomeone && (
                <SignatureField isAnonymous={isAnonymous} onChange={setIsAnonymous} disabled={isPending} />
              )}

              <div role="group" aria-labelledby="arrives-title" className="flex flex-col gap-3">
                <h3 id="arrives-title" className="text-sm font-semibold text-foreground">
                  When should it arrive?
                </h3>
                <DeliveryDayPicker value={deliveryDay} onChange={setDeliveryDay} />
              </div>

              <PostedFromField value={postedFrom} onChange={setPostedFrom} disabled={isPending} isForSomeone={isForSomeone} />

              <div role="group" aria-labelledby="feeling-title" className="flex flex-col gap-3">
                <div className="flex flex-col">
                  <h3 id="feeling-title" className="text-sm font-semibold text-foreground">
                    How are you feeling right now?
                  </h3>
                  <p className="text-xs text-muted-foreground">Optional. It picks the stamp and the color of the wax seal.</p>
                </div>
                <div className="flex flex-col items-start gap-2">
                  <MoodSelector value={mood} onChange={setMood} label="How are you feeling right now?" hideLabel />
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

        <div className="sticky bottom-0 z-10 -mx-4 border-t border-border/60 bg-background/90 px-4 py-3 backdrop-blur supports-[backdrop-filter]:bg-background/75 sm:-mx-6 sm:px-6">
          {isConfirming ? (
            <ConfirmBar
              icon={<Lock aria-hidden className="mt-0.5 size-4 shrink-0 text-primary-hover" />}
              message={
                isForSomeone ? (
                  <>
                    Ready to seal? {name || toEmail} gets a note today that a letter {isAnonymous ? "" : "from you "}is on its way, and can
                    open it on <span className="font-medium">{formatDate(deliveryDay, "weekdayDate")}</span>.{" "}
                    {isAnonymous && "Your name won't be on it. "}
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
            <div className="flex items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3 text-xs text-muted-foreground">
                <span aria-live="polite" className="truncate">
                  {isDraftSaved
                    ? "Draft saved on this device ✓"
                    : isForSomeone && !toEmail
                      ? "Add their email and a few words"
                      : "Write a few words to seal it"}
                </span>
                {trimmed && (
                  <Button
                    type="button"
                    variant="link"
                    size="sm"
                    className="shrink-0 px-0 text-muted-foreground hover:text-destructive"
                    onClick={startOver}
                  >
                    Start over
                  </Button>
                )}
              </div>
              <Button type="submit" size="lg" className="shrink-0" disabled={!canSeal}>
                <Lock data-icon="inline-start" />
                Seal this letter
              </Button>
            </div>
          )}
        </div>
      </form>
    </PageShell>
  );
}
