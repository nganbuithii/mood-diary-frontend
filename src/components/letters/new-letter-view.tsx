"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Lock } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { ConfirmBar } from "@/components/ui/confirm-bar";
import { BackLink, PageHeader, PageShell } from "@/components/layout/page-shell";
import { DeliveryDayPicker } from "@/components/letters/delivery-day-picker";
import { Envelope } from "@/components/letters/envelope";
import { LetterBodyField, type LetterBodyFieldHandle } from "@/components/letters/letter-body-field";
import { SealingScene } from "@/components/letters/sealing-scene";
import { MoodSelector } from "@/components/mood-diary/mood-selector";
import { MOOD_META } from "@/components/mood-diary/mood.constants";
import type { Mood } from "@/features/diary/types/mood.types";
import { useCurrentUser } from "@/features/auth/hooks/use-current-user";
import { clearLetterDraft, readLetterDraft, useAutosaveLetterDraft } from "@/features/letters/hooks/use-letter-draft";
import { useCreateLetter } from "@/features/letters/hooks/use-letters";
import { MAX_LETTER_LENGTH } from "@/features/letters/types/letter.types";
import {
  defaultDeliveryDay,
  deliverAtFor,
  envelopeAddress,
  formatOpeningTime,
  timeUntilLabel,
} from "@/features/letters/utils/letter-dates";
import { getErrorMessage } from "@/lib/api/http-error";
import { formatDate } from "@/lib/date";
import { useToday } from "@/lib/hooks/use-today";

const subscribeNoop = () => () => {};

export function NewLetterView() {
  const isClient = useSyncExternalStore(subscribeNoop, () => true, () => false);
  return isClient ? <LetterComposer /> : null;
}

function LetterComposer() {
  const router = useRouter();
  const createLetter = useCreateLetter();
  const bodyRef = useRef<LetterBodyFieldHandle>(null);
  const email = useCurrentUser().data?.email;

  const today = useToday();
  const [restoredDraft] = useState(() => readLetterDraft(today));
  const [body, setBody] = useState(restoredDraft?.body ?? "");
  const [mood, setMood] = useState<Mood | null>(restoredDraft?.mood ?? null);
  const [deliveryDay, setDeliveryDay] = useState(() => restoredDraft?.deliveryDay ?? defaultDeliveryDay(today));
  const [isConfirming, setIsConfirming] = useState(false);
  const [isSealing, setIsSealing] = useState(false);
  const [isSceneDone, setIsSceneDone] = useState(false);
  const handleSceneDone = useCallback(() => setIsSceneDone(true), []);

  const isDraftSaved = useAutosaveLetterDraft({ body, mood, deliveryDay }, { paused: createLetter.isSuccess });

  const trimmed = body.trim();
  const canSeal = trimmed.length > 0 && body.length <= MAX_LETTER_LENGTH && !createLetter.isPending;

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
    clearLetterDraft();
    bodyRef.current?.focus();
  };

  const sealedId = createLetter.data?.id;
  useEffect(() => {
    if (isSceneDone && sealedId) router.push(`/letters?sealed=${sealedId}`);
  }, [isSceneDone, sealedId, router]);

  const seal = () => {
    setIsSealing(true);
    setIsSceneDone(false);
    createLetter.mutate(
      { body: trimmed, deliverAt: deliverAtFor(deliveryDay), moodAtWriting: mood ?? undefined },
      {
        onSuccess: clearLetterDraft,
        onError: (error) => {
          setIsSealing(false);
          setIsConfirming(false);
          toast.error(getErrorMessage(error, "Couldn't seal your letter. Please try again."));
        },
      },
    );
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (canSeal) setIsConfirming(true);
  };

  if (isSealing) {
    return (
      <PageShell width="medium" className="gap-6">
        <SealingScene mood={mood} deliveryDay={deliveryDay} onSealed={handleSceneDone} />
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

      <PageHeader
        title="A letter to future you"
        description="Write freely. No one else will ever read it, and you won't either until the day it arrives."
      />

      <form onSubmit={handleSubmit} className="flex flex-col gap-10">
        <LetterBodyField ref={bodyRef} value={body} disabled={createLetter.isPending} onChange={setBody} />

        <section aria-labelledby="envelope-title" className="flex flex-col gap-5">
          <div className="flex flex-col gap-0.5">
            <h2 id="envelope-title" className="font-heading text-2xl text-foreground">
              Address the envelope
            </h2>
            <p className="text-sm text-muted-foreground">Pick the day it arrives, and how you feel as you seal it.</p>
          </div>

          <div className="grid items-start gap-8 sm:grid-cols-[minmax(0,15rem)_minmax(0,1fr)]">
            <figure className="m-0 flex flex-col items-center gap-3 sm:sticky sm:top-24">
              <Envelope mood={mood} address={envelopeAddress(deliverAtFor(deliveryDay))} className="max-w-60" />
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
              <>
                Ready to seal? You won&apos;t be able to read or change it until{" "}
                <span className="font-medium">{formatDate(deliveryDay, "weekdayDate")}</span>.
                {email && <> That morning we&apos;ll send a note to {email}.</>}
              </>
            }
            confirmLabel="Seal it"
            cancelLabel="Keep writing"
            pendingLabel="Sealing…"
            isPending={createLetter.isPending}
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
                Write a few words to seal your letter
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
