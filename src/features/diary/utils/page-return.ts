import type { DiaryEntryDto } from "@/features/diary/types/diary-entry.types";
import type { SchedulePageReturnRequest } from "@/features/diary/types/page-return.types";
import { addMonthsClamped } from "@/features/letters/utils/letter-dates";
import { formatDate, formatDateKey, parseDateKey } from "@/lib/date";

export type ReturnChoice = "month" | "year" | "hard" | "keep";

export const RETURN_CHOICES: ReturnChoice[] = ["month", "year", "hard", "keep"];

const MONTHS_AWAY = { month: 1, year: 12 } as const;

export function returnDay(choice: ReturnChoice, writtenOn: Date): Date | null {
  return choice === "month" || choice === "year" ? addMonthsClamped(writtenOn, MONTHS_AWAY[choice]) : null;
}

export function returnPlan(choice: ReturnChoice, writtenOn: Date): SchedulePageReturnRequest {
  const day = returnDay(choice, writtenOn);
  return { date: formatDateKey(writtenOn), returnOn: day && formatDateKey(day), onHardDay: choice === "hard" };
}

export function returnChoiceOf(entry: DiaryEntryDto): ReturnChoice {
  if (entry.returnOnHardDay) return "hard";
  if (!entry.returnOn) return "keep";
  const month = addMonthsClamped(parseDateKey(entry.date), MONTHS_AWAY.month);
  return entry.returnOn === formatDateKey(month) ? "month" : "year";
}

export function returnAddress(choice: ReturnChoice, writtenOn: Date): string {
  if (choice === "hard") return "To: me, on a hard day";
  const day = returnDay(choice, writtenOn);
  return day ? `To: me, ${formatDate(day, "longDate")}` : "Kept in my diary";
}
