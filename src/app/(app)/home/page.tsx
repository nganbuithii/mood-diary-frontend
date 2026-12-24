import type { Metadata } from "next";
import { TodayView } from "@/components/today/today-view";
import { MOOD_OPTIONS } from "@/components/mood-diary/mood.constants";

export const metadata: Metadata = {
  title: "Today",
};

export default async function HomePage({ searchParams }: PageProps<"/home">) {
  const { mood } = await searchParams;
  const initialMood = MOOD_OPTIONS.find((option) => option.value === mood)?.value;
  return <TodayView initialMood={initialMood} />;
}
