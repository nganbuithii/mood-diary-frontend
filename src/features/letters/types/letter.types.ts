import type { Mood } from "@/features/diary/types/mood.types";
import type { Song } from "@/features/songs/types/song.types";
import type { LETTER_STATUS } from "@/features/letters/constants/letter.constants";
import type { Province } from "@/features/letters/constants/provinces";

export type LetterStatus = (typeof LETTER_STATUS)[keyof typeof LETTER_STATUS];

export interface LetterSummaryDto {
  id: string;
  deliverAt: string;
  createdAt: string;
  status: LetterStatus;
  moodAtWriting: Mood | null;
  postedFrom: string | null;
  preview: string | null;
}

export interface OpenedLetterDto {
  id: string;
  body: string;
  moodAtWriting: Mood | null;
  deliverAt: string;
  createdAt: string;
  openedAt: string;
  song: Song | null;
}

export interface CreateLetterRequest {
  body: string;
  deliverAt: string;
  moodAtWriting?: Mood;
  postedFrom?: Province;
  songId?: string;
}

export type SentLetterStatus = "sealed" | "delivered" | "opened";

export interface SentLetterDto {
  id: string;
  recipientEmail: string;
  recipientName: string | null;
  isAnonymous: boolean;
  deliverAt: string;
  createdAt: string;
  status: SentLetterStatus;
  moodAtWriting: Mood | null;
  postedFrom: string | null;
  cancellableUntil: string;
}

export interface SendLetterRequest extends CreateLetterRequest {
  recipientEmail: string;
  recipientName?: string;
  isAnonymous?: boolean;
}

export interface SharedLetterDto {
  /** null when the sender stayed anonymous. */
  senderName: string | null;
  recipientName: string | null;
  deliverAt: string;
  createdAt: string;
  status: LetterStatus;
  moodAtWriting: Mood | null;
  postedFrom: string | null;
}

export interface OpenedSharedLetterDto extends SharedLetterDto {
  body: string;
  openedAt: string;
  song: Song | null;
}

export const MAX_LETTER_LENGTH = 5000;
export const MAX_RECIPIENT_NAME_LENGTH = 60;
