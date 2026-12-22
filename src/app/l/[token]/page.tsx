import type { Metadata } from "next";
import { SharedLetterView } from "@/components/letters/shared-letter-view";

export const metadata: Metadata = {
  title: "A letter for you",
};

export default async function SharedLetterPage({ params }: PageProps<"/l/[token]">) {
  const { token } = await params;
  return <SharedLetterView token={token} />;
}
