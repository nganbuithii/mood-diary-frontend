import type { Metadata } from "next";
import { StopLettersView } from "@/components/letters/stop-letters-view";

export const metadata: Metadata = {
  title: "Stop letters",
};

export default async function StopLettersPage({ params }: PageProps<"/l/[token]/stop">) {
  const { token } = await params;
  return <StopLettersView token={token} />;
}
