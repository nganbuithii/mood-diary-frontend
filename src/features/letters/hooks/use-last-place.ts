import { useState } from "react";
import { PROVINCES, type Province } from "@/features/letters/constants/provinces";

const LAST_PLACE_KEY = "moodiary-letter-place";

function readLastPlace(): Province | null {
  try {
    const stored = localStorage.getItem(LAST_PLACE_KEY);
    return PROVINCES.find((province) => province === stored) ?? null;
  } catch {
    return null;
  }
}

export function useLastPlace() {
  const [place, setPlace] = useState(readLastPlace);

  const choosePlace = (next: Province | null) => {
    setPlace(next);
    try {
      if (next) localStorage.setItem(LAST_PLACE_KEY, next);
      else localStorage.removeItem(LAST_PLACE_KEY);
    } catch {
      // storage blocked: the choice still applies to this letter
    }
  };

  return [place, choosePlace] as const;
}
