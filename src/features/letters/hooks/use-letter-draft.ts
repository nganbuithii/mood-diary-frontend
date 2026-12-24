import { useEffect, useState } from "react";
import type { Mood } from "@/features/diary/types/mood.types";
import {
  defaultDeliveryDay,
  earliestDeliveryDay,
  latestDeliveryDay,
} from "@/features/letters/utils/letter-dates";
import type { Song } from "@/features/songs/types/song.types";
import { formatDateKey, tryParseDateKey } from "@/lib/date";

export type LetterRecipient = "me" | "someone";

const DRAFT_KEYS: Record<LetterRecipient, string> = {
  me: "moodiary-letter-draft",
  someone: "moodiary-letter-draft-someone",
};
const SAVE_DELAY_MS = 600;

export interface LetterDraft {
  body: string;
  mood: Mood | null;
  song?: Song | null;
  deliveryDay: Date;
  recipientName?: string;
  recipientEmail?: string;
  isAnonymous?: boolean;
}

interface StoredDraft extends Omit<LetterDraft, "deliveryDay"> {
  deliveryDay: string;
}

export function readLetterDraft(today: Date, recipient: LetterRecipient): LetterDraft | null {
  try {
    const raw = localStorage.getItem(DRAFT_KEYS[recipient]);
    if (!raw) return null;
    const stored = JSON.parse(raw) as StoredDraft;
    if (!stored.body?.trim()) return null;
    const day = tryParseDateKey(stored.deliveryDay);
    const isValidDay = day && day >= earliestDeliveryDay(today) && day <= latestDeliveryDay(today);
    return { ...stored, deliveryDay: isValidDay ? day : defaultDeliveryDay(today) };
  } catch {
    return null;
  }
}

export function clearLetterDraft(recipient: LetterRecipient) {
  try {
    localStorage.removeItem(DRAFT_KEYS[recipient]);
  } catch {
    // storage blocked: nothing to clear
  }
}

export function useAutosaveLetterDraft(
  current: LetterDraft,
  { recipient, paused = false }: { recipient: LetterRecipient; paused?: boolean },
) {
  const [isSaved, setIsSaved] = useState(false);
  const { body, mood, song, deliveryDay, recipientName, recipientEmail, isAnonymous } = current;

  useEffect(() => {
    if (paused) return;
    const key = DRAFT_KEYS[recipient];
    const timer = setTimeout(() => {
      try {
        if (body.trim()) {
          const stored: StoredDraft = {
            body,
            mood,
            song,
            deliveryDay: formatDateKey(deliveryDay),
            recipientName,
            recipientEmail,
            isAnonymous,
          };
          localStorage.setItem(key, JSON.stringify(stored));
          setIsSaved(true);
        } else {
          localStorage.removeItem(key);
          setIsSaved(false);
        }
      } catch {
        setIsSaved(false);
      }
    }, SAVE_DELAY_MS);
    return () => clearTimeout(timer);
  }, [body, mood, song, deliveryDay, recipientName, recipientEmail, isAnonymous, recipient, paused]);

  return isSaved;
}
