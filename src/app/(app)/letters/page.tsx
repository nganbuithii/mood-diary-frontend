import type { Metadata } from "next";
import { LetterboxView } from "@/components/letters/letterbox-view";

export const metadata: Metadata = {
  title: "Letterbox",
};

export default async function LettersPage({ searchParams }: PageProps<"/letters">) {
  const { sealed, sent } = await searchParams;
  return (
    <LetterboxView
      justSealedId={typeof sealed === "string" ? sealed : undefined}
      justSentId={typeof sent === "string" ? sent : undefined}
    />
  );
}
