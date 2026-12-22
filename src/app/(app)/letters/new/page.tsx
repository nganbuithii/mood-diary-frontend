import type { Metadata } from "next";
import { NewLetterView } from "@/components/letters/new-letter-view";

export const metadata: Metadata = {
  title: "Write a letter",
};

export default async function NewLetterPage({ searchParams }: PageProps<"/letters/new">) {
  const { to } = await searchParams;
  return <NewLetterView recipient={to === "someone" ? "someone" : "me"} />;
}
