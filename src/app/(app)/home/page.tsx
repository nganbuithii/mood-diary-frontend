import type { Metadata } from "next";
import { HomeView } from "@/components/home/home-view";
import { MOOD_OPTIONS } from "@/components/mood-diary/mood.constants";

export const metadata: Metadata = {
  title: "Home",
};

export default async function HomePage({ searchParams }: PageProps<"/home">) {
  const { mood } = await searchParams;
  const initialMood = MOOD_OPTIONS.find((option) => option.value === mood)?.value;
  return <HomeView initialMood={initialMood} />;
}
