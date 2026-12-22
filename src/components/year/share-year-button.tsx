"use client";

import { useState } from "react";
import { Share2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { drawYearShareImage } from "@/components/year/year-share-image";
import type { YearSummary } from "@/features/diary/utils/year-summary";
import type { Mood } from "@/features/diary/types/mood.types";
import { downloadBlob } from "@/lib/download";

interface ShareYearButtonProps {
  summary: YearSummary;
  moodByDate: Map<string, Mood>;
  today: Date;
}

export function ShareYearButton({ summary, moodByDate, today }: ShareYearButtonProps) {
  const [isPreparing, setIsPreparing] = useState(false);

  const handleShare = async () => {
    setIsPreparing(true);
    try {
      const blob = await drawYearShareImage(summary, moodByDate, today);
      const filename = `${summary.year}-in-pages.png`;
      const file = new File([blob], filename, { type: "image/png" });

      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], title: `${summary.year} in pages` });
      } else {
        downloadBlob(blob, filename);
        toast.success("Your year is saved as an image ♡");
      }
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      toast.error("Couldn't make the image. Please try again.");
    } finally {
      setIsPreparing(false);
    }
  };

  return (
    <Button type="button" variant="outline" className="rounded-full" onClick={handleShare} disabled={isPreparing}>
      <Share2 data-icon="inline-start" />
      {isPreparing ? "Making your image..." : "Share as an image"}
    </Button>
  );
}
