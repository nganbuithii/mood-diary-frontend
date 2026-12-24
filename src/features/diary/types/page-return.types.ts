import type { Mood } from "@/features/diary/types/mood.types";

export interface WaitingPageDto {
  date: string;
  mood: Mood;
}

export interface WaitingPagesDto {
  due: WaitingPageDto[];
  hardDay: WaitingPageDto | null;
}

export interface SchedulePageReturnRequest {
  date: string;
  returnOn: string | null;
  onHardDay: boolean;
}

export interface ReplyToPageRequest {
  date: string;
  reply: string;
}

export const MAX_REPLY_LENGTH = 2000;
