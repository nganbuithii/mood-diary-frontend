"use client";

import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

import { useDiaryEntryForm } from "@/components/mood-diary/diary-entry-fields";
import { DoneStep } from "@/components/today/done-step";
import { MailStep } from "@/components/today/mail-step";
import { ReadStep } from "@/components/today/read-step";
import { SealStep } from "@/components/today/seal-step";
import { WriteStep } from "@/components/today/write-step";
import type { DiaryEntryDto } from "@/features/diary/types/diary-entry.types";
import type { Mood } from "@/features/diary/types/mood.types";
import type { WaitingPageDto, WaitingPagesDto } from "@/features/diary/types/page-return.types";
import { useOpenReturnedPage, useSchedulePageReturn } from "@/features/diary/hooks/use-page-returns";
import { useUpsertDiaryEntry } from "@/features/diary/hooks/use-upsert-diary-entry";
import { returnChoiceOf, returnPlan, type ReturnChoice } from "@/features/diary/utils/page-return";
import { LETTER_STATUS } from "@/features/letters/constants/letter.constants";
import type { LetterSummaryDto } from "@/features/letters/types/letter.types";
import { getErrorMessage } from "@/lib/api/http-error";
import { formatDateKey, isSameDay } from "@/lib/date";
import { useToday } from "@/lib/hooks/use-today";

type Step = "mail" | "write" | "seal" | "done";

const MAIL_SKIPPED_KEY = "moodiary-mail-skipped-on";

function wasMailSkipped(dateKey: string) {
  try {
    return localStorage.getItem(MAIL_SKIPPED_KEY) === dateKey;
  } catch {
    return false;
  }
}

function rememberMailSkipped(dateKey: string) {
  try {
    localStorage.setItem(MAIL_SKIPPED_KEY, dateKey);
  } catch {
    // Storage blocked: the envelope just shows again next time.
  }
}

interface TodayFlowProps {
  day: Date;
  entries: DiaryEntryDto[];
  waiting: WaitingPagesDto;
  letters: LetterSummaryDto[];
  initialMood?: Mood;
  onNewDay: () => void;
}

export function TodayFlow({ day, entries, waiting, letters, initialMood, onNewDay }: TodayFlowProps) {
  const dateKey = formatDateKey(day);
  const entry = entries.find((item) => item.date === dateKey);
  const readyLetters = letters.filter((letter) => letter.status === LETTER_STATUS.READY);
  const hasMail = waiting.due.length > 0 || readyLetters.length > 0;

  const form = useDiaryEntryForm(entry, initialMood);
  const [step, setStep] = useState<Step>(() => {
    if (initialMood) return "write";
    if (hasMail && !wasMailSkipped(dateKey)) return "mail";
    return entry ? "done" : "write";
  });
  const [openingPage, setOpeningPage] = useState<WaitingPageDto | null>(null);
  const [reading, setReading] = useState<{ page: DiaryEntryDto; isHardDay: boolean } | null>(null);
  const [isHardDayAnswered, setIsHardDayAnswered] = useState(false);
  const [choice, setChoice] = useState<ReturnChoice>(entry ? returnChoiceOf(entry) : "month");
  const [isPressing, setIsPressing] = useState(false);

  const openPage = useOpenReturnedPage();
  const upsertEntry = useUpsertDiaryEntry();
  const scheduleReturn = useSchedulePageReturn();

  const today = useToday();
  const isUntouched = form.values === null && step !== "seal" && !reading;
  useEffect(() => {
    if (isUntouched && !isSameDay(today, day)) onNewDay();
  }, [today, day, isUntouched, onNewDay]);

  const containerRef = useRef<HTMLDivElement>(null);
  const screen = reading ? `read-${reading.page.date}` : step;
  const shownScreen = useRef(screen);
  useEffect(() => {
    if (shownScreen.current === screen) return;
    shownScreen.current = screen;
    window.scrollTo(0, 0);
    containerRef.current?.querySelector<HTMLElement>("[data-step-focus]")?.focus({ preventScroll: true });
  }, [screen]);

  const mailPage = openingPage ?? waiting.due[0];
  const leaveMail = () => setStep(entry ? "done" : "write");

  const openHardDayPage = () => {
    if (!waiting.hardDay) return;
    openPage.mutate(waiting.hardDay.date, {
      onSuccess: (page) => {
        setIsHardDayAnswered(true);
        setReading({ page, isHardDay: true });
      },
      onError: (error) => toast.error(getErrorMessage(error, "Couldn't open that page. Please try again.")),
    });
  };

  const finishReading = () => {
    setReading(null);
    if (step === "mail" && !hasMail) leaveMail();
  };

  const pressSeal = async () => {
    try {
      if (form.values) {
        await upsertEntry.mutateAsync({ date: dateKey, ...form.values });
        form.clearPhotos();
      }
      await scheduleReturn.mutateAsync(returnPlan(choice, day));
      setIsPressing(true);
      setStep("done");
    } catch (error) {
      toast.error(getErrorMessage(error, "Couldn't seal your page. Please try again."));
    }
  };

  const reopen = () => {
    setIsPressing(false);
    setStep("write");
  };

  return (
    <div ref={containerRef}>
      {reading ? (
        <ReadStep
          key={reading.page.date}
          page={reading.page}
          doneLabel={reading.isHardDay ? "Back to today's page" : hasMail || entry ? "Keep it" : "Keep it, and write today"}
          onDone={finishReading}
        />
      ) : step === "mail" && (hasMail || openingPage) ? (
        <MailStep
          key={mailPage?.date ?? readyLetters[0].id}
          page={mailPage}
          letter={readyLetters[0]}
          isOpening={openingPage !== null}
          onOpeningChange={(isOpening) => setOpeningPage(isOpening ? mailPage : null)}
          onOpened={(page) => {
            setOpeningPage(null);
            setReading({ page, isHardDay: false });
          }}
          onSkip={() => {
            rememberMailSkipped(dateKey);
            leaveMail();
          }}
        />
      ) : step === "seal" && form.mood ? (
        <SealStep
          mood={form.mood}
          day={day}
          choice={choice}
          onChoose={setChoice}
          isSaving={upsertEntry.isPending || scheduleReturn.isPending}
          onPress={pressSeal}
          onBack={() => setStep("write")}
        />
      ) : step === "done" && entry ? (
        <DoneStep entry={entry} entries={entries} day={day} isPressing={isPressing} onReopen={reopen} />
      ) : (
        <WriteStep
          form={form}
          hasHardDayPage={waiting.hardDay !== null && !isHardDayAnswered}
          isOpeningHardDayPage={openPage.isPending}
          onOpenHardDayPage={openHardDayPage}
          onDismissHardDayPage={() => setIsHardDayAnswered(true)}
          onFold={() => setStep("seal")}
        />
      )}
    </div>
  );
}
